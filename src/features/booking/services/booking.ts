import { supabase } from '@/services/supabase/client';

// Types
import { Booking, BookingStatus } from '@/features/booking/types/booking';
import {
  SeatReservation,
  SeatReservationStatus,
} from '@/features/booking/types/cinema';

// Utils
import { keysToCamel } from '@/utils/convert';

// Constants
import { PAGINATION } from '@/constants';

export interface CreateBookingData {
  userId: string;
  showtimeId: string;
  seats: string[];
  totalAmount: number;
  promoCodeId?: string;
  discountAmount?: number;
  walletId: string;
}

interface BookingTransactionResult {
  bookingId: string;
  bookingNumber: string;
  ticketIds: string[];
  walletTransactionId: string;
  newWalletBalance: number;
}

export class BookingsService {
  private static instance: BookingsService;

  private constructor() {}

  static getInstance(): BookingsService {
    if (!BookingsService.instance) {
      BookingsService.instance = new BookingsService();
    }
    return BookingsService.instance;
  }

  async getBookings(userId: string, status?: string): Promise<Booking[]> {
    try {
      let query = supabase
        .from('bookings')
        .select(
          `
          id,
          user_id,
          showtime_id,
          booking_number,
          total_seats,
          seat_numbers,
          subtotal,
          discount_amount,
          total_amount,
          payment_method,
          payment_status,
          booking_status,
          expires_at,
          created_at,
          updated_at,
          showtime:showtimes!inner(
            id,
            show_date,
            show_time,
            end_time,
            price,
            movie:movies!inner(
              id,
              title,
              poster_url,
              genre,
              duration_minutes,
              rating
            ),
            cinema_hall:cinema_halls!inner(
              id,
              name,
              hall_type,
              cinema:cinemas!inner(
                id,
                name,
                city,
                address
              )
            )
          )
        `,
        )
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('booking_status', status);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return keysToCamel(data || []) as Booking[];
    } catch (error) {
      throw error;
    }
  }

  async getBookingById(bookingId: string): Promise<Booking> {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(
          `
          *,
          showtime:showtimes!inner(
            *,
            movie:movies!inner(*),
            cinema_hall:cinema_halls!inner(
              *,
              cinema:cinemas!inner(*)
            )
          ),
          tickets:tickets(*)
        `,
        )
        .eq('id', bookingId)
        .single();

      if (error) {
        throw error;
      }

      return keysToCamel(data) as Booking;
    } catch (error) {
      throw error;
    }
  }

  async createBooking(data: CreateBookingData): Promise<Booking> {
    try {
      const subtotal = data.totalAmount + (data.discountAmount || 0);

      // Call Edge Function which handles wallet update with service_role privileges
      const { data: booking, error } = await supabase.functions.invoke(
        'create-booking',
        {
          body: {
            userId: data.userId,
            walletId: data.walletId,
            showtimeId: data.showtimeId,
            seats: data.seats,
            totalAmount: data.totalAmount,
            subtotal,
            discountAmount: data.discountAmount || 0,
            promoCodeId: data.promoCodeId,
          },
        },
      );

      if (error) {
        const errorMessage =
          typeof error === 'object' && error !== null && 'message' in error
            ? (error.message as string)
            : String(error);

        if (errorMessage.includes('Insufficient wallet balance')) {
          throw new Error('Insufficient wallet balance');
        } else if (errorMessage.includes('Wallet not found')) {
          throw new Error('Wallet not found or inactive');
        } else if (errorMessage.includes('Seats no longer available')) {
          throw new Error('Selected seats are no longer available');
        } else if (errorMessage.includes('Showtime not found')) {
          throw new Error('Showtime not found');
        } else if (errorMessage.includes('already started')) {
          throw new Error('Showtime has already started');
        } else {
          throw new Error(errorMessage || 'Booking creation failed');
        }
      }

      if (!booking) {
        throw new Error('No result returned from booking creation');
      }

      // Edge Function returns complete booking with all relations
      return booking as Booking;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Cancel booking with refund using atomic transaction
   */
  async cancelBooking(bookingId: string): Promise<void> {
    try {
      // Get booking to determine refund amount
      const booking = await this.getBookingById(bookingId);

      if (!booking) {
        throw new Error('Booking not found');
      }

      if (booking.bookingStatus === BookingStatus.CANCELLED) {
        throw new Error('Booking already cancelled');
      }

      // Call stored procedure for atomic cancel + refund
      const { error } = await supabase.rpc('cancel_booking_with_refund', {
        p_booking_id: bookingId,
        p_refund_amount: booking.totalAmount,
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      throw error;
    }
  }

  async reserveSeats(
    showtimeId: string,
    userId: string,
    seats: string[],
  ): Promise<SeatReservation> {
    try {
      const reservedUntil = new Date();
      reservedUntil.setMinutes(reservedUntil.getMinutes() + 10); // 10 minute expiry

      const { data, error } = await supabase
        .from('seat_reservations')
        .insert({
          showtime_id: showtimeId,
          user_id: userId,
          seat_numbers: seats,
          reserved_until: reservedUntil.toISOString(),
          status: SeatReservationStatus.RESERVED,
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return keysToCamel(data) as SeatReservation;
    } catch (error) {
      throw error;
    }
  }

  async releaseSeats(reservationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('seat_reservations')
        .update({ status: SeatReservationStatus.RELEASED })
        .eq('id', reservationId);

      if (error) {
        throw error;
      }
    } catch (error) {
      throw error;
    }
  }

  async getBookingsPaginated(
    userId: string,
    status?: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ): Promise<Booking[]> {
    try {
      let query = supabase
        .from('bookings')
        .select(
          `
          id,
          booking_number,
          total_seats,
          seat_numbers,
          total_amount,
          booking_status,
          payment_status,
          created_at,
          showtime:showtimes!inner(
            id,
            show_date,
            show_time,
            price,
            movie:movies!inner(
              id,
              title,
              poster_url,
              genre,
              duration_minutes
            ),
            cinema_hall:cinema_halls!inner(
              id,
              name,
              cinema:cinemas!inner(
                id,
                name,
                city
              )
            )
          )
        `,
        )
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(page * limit, (page + 1) * limit - 1);

      if (status) {
        query = query.eq('booking_status', status);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return keysToCamel(data || []) as Booking[];
    } catch (error) {
      throw error;
    }
  }
}

export const bookingsService = BookingsService.getInstance();
