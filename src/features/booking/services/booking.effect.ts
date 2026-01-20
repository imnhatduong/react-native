/**
 * Booking Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of booking operations with:
 * - Type-safe error handling using BookingError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Atomic transactions for booking creation and cancellation
 * - Seat reservation management
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Supabase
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

// Error
import { BookingError } from '@/effect';

// Schedules
import { retrySchedule } from '@/effect/utils';

export interface CreateBookingData {
  userId: string;
  showtimeId: string;
  seats: string[];
  totalAmount: number;
  promoCodeId?: string;
  discountAmount?: number;
  walletId: string;
}

/**
 * Booking Service - Effect-based implementation
 */
export class BookingsServiceEffect {
  /**
   * Get bookings for a user
   */
  static getBookings(userId: string, status?: string) {
    return Effect.tryPromise({
      try: async () => {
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
          throw BookingError.networkError(error);
        }

        return keysToCamel(data || []) as Booking[];
      },
      catch: error =>
        error instanceof BookingError
          ? error
          : BookingError.networkError(error),
    });
  }

  /**
   * Get bookings with resilience
   */
  static getBookingsWithResilience(userId: string, status?: string) {
    return pipe(
      BookingsServiceEffect.getBookings(userId, status),
      Effect.retry(retrySchedule),
      Effect.timeout('20 seconds'),
      Effect.mapError(() =>
        BookingError.timeout('Fetching bookings timed out'),
      ),
    );
  }

  /**
   * Get booking by ID
   */
  static getBookingById(bookingId: string) {
    return Effect.tryPromise({
      try: async () => {
        console.log('[getBookingById] Fetching booking:', bookingId);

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

        console.log('[getBookingById] Query result:', {
          hasData: !!data,
          error,
        });

        if (error) {
          console.error('[getBookingById] Database error:', error);
          if (error.code === 'PGRST116') {
            throw BookingError.notFound(bookingId);
          }
          throw BookingError.networkError(error);
        }

        console.log('[getBookingById] Booking fetched successfully');
        return keysToCamel(data) as Booking;
      },
      catch: error => {
        console.error('[getBookingById] Exception:', error);
        return error instanceof BookingError
          ? error
          : BookingError.networkError(error);
      },
    });
  }

  /**
   * Get booking by ID with resilience
   */
  static getBookingByIdWithResilience(bookingId: string) {
    return pipe(
      BookingsServiceEffect.getBookingById(bookingId),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        BookingError.timeout('Fetching booking details timed out'),
      ),
    );
  }

  /**
   * Create booking with payment
   * Uses atomic database transaction via RPC
   */
  static createBooking(data: CreateBookingData) {
    return Effect.gen(function* () {
      const subtotal = data.totalAmount + (data.discountAmount || 0);

      console.log('[createBooking] Starting booking creation:', {
        userId: data.userId,
        walletId: data.walletId,
        showtimeId: data.showtimeId,
        seats: data.seats,
        totalAmount: data.totalAmount,
      });

      // Call database function for atomic transaction
      const rpcResult = yield* Effect.tryPromise({
        try: async () => {
          const { data: rpcData, error } = await supabase.rpc(
            'create_booking_with_payment',
            {
              p_user_id: data.userId,
              p_wallet_id: data.walletId,
              p_showtime_id: data.showtimeId,
              p_seat_numbers: data.seats,
              p_subtotal: subtotal,
              p_total_amount: data.totalAmount,
              p_discount_amount: data.discountAmount || 0,
              p_promo_code_id: data.promoCodeId,
            },
          );

          console.log('[createBooking] RPC response:', { rpcData, error });

          if (error) {
            console.error('[createBooking] RPC error:', error);
            if (error.message.includes('Insufficient wallet balance')) {
              throw BookingError.paymentFailed(
                'Insufficient wallet balance',
                error,
              );
            } else if (error.message.includes('Wallet not found')) {
              throw BookingError.paymentFailed(
                'Wallet not found or inactive',
                error,
              );
            } else if (error.message.includes('Seats no longer available')) {
              throw BookingError.seatsNotAvailable(data.seats);
            } else if (error.message.includes('Showtime not found')) {
              throw BookingError.showtimeNotFound(data.showtimeId);
            } else if (error.message.includes('already started')) {
              throw BookingError.showtimeAlreadyStarted();
            } else {
              throw BookingError.paymentFailed(
                error.message || 'Booking creation failed',
                error,
              );
            }
          }

          if (!rpcData || rpcData.length === 0) {
            console.error('[createBooking] No data returned from RPC');
            throw BookingError.paymentFailed(
              'No result returned from booking transaction',
            );
          }

          console.log('[createBooking] RPC successful, tx result:', rpcData[0]);
          return rpcData;
        },
        catch: error => {
          console.error('[createBooking] Exception in RPC call:', error);
          return error instanceof BookingError
            ? error
            : BookingError.paymentFailed('Failed to create booking', error);
        },
      });

      const txResult = keysToCamel(rpcResult[0]);

      // Fetch complete booking with all relations
      const booking = yield* BookingsServiceEffect.getBookingById(
        txResult.bookingId,
      );

      return booking;
    });
  }

  /**
   * Create booking with resilience
   */
  static createBookingWithResilience(data: CreateBookingData) {
    return pipe(
      BookingsServiceEffect.createBooking(data),
      Effect.retry(retrySchedule),
      Effect.timeout('45 seconds'),
      Effect.mapError(() => BookingError.timeout('Booking creation timed out')),
    );
  }

  /**
   * Cancel booking with refund
   * Uses atomic database transaction via RPC
   */
  static cancelBooking(bookingId: string) {
    return Effect.gen(function* () {
      // Get booking to determine refund amount
      const booking = yield* BookingsServiceEffect.getBookingById(bookingId);

      if (!booking) {
        throw BookingError.notFound(bookingId);
      }

      if (booking.bookingStatus === BookingStatus.CANCELLED) {
        throw BookingError.alreadyCancelled(bookingId);
      }

      // Call stored procedure for atomic cancel + refund
      const { error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase.rpc('cancel_booking_with_refund', {
            p_booking_id: bookingId,
            p_refund_amount: booking.totalAmount,
          });

          return result;
        },
        catch: error =>
          error instanceof BookingError
            ? error
            : BookingError.cancellationFailed(
                'Failed to cancel booking',
                error,
              ),
      });

      if (error) {
        throw BookingError.cancellationFailed(
          error.message || 'Cancellation failed',
          error,
        );
      }

      return { success: true, bookingId };
    });
  }

  /**
   * Cancel booking with resilience
   */
  static cancelBookingWithResilience(bookingId: string) {
    return pipe(
      BookingsServiceEffect.cancelBooking(bookingId),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.mapError(() => BookingError.timeout('Cancellation timed out')),
    );
  }

  /**
   * Reserve seats temporarily
   */
  static reserveSeats(showtimeId: string, userId: string, seats: string[]) {
    return Effect.gen(function* () {
      const reservedUntil = new Date();
      reservedUntil.setMinutes(reservedUntil.getMinutes() + 10); // 10 minute expiry

      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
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

          return result;
        },
        catch: error =>
          error instanceof BookingError
            ? error
            : BookingError.networkError(error),
      });

      if (error) {
        if (error.message.includes('already reserved')) {
          throw BookingError.seatsNotAvailable(seats);
        }
        throw BookingError.networkError(error);
      }

      return keysToCamel(data) as SeatReservation;
    });
  }

  /**
   * Reserve seats with resilience
   */
  static reserveSeatsWithResilience(
    showtimeId: string,
    userId: string,
    seats: string[],
  ) {
    return pipe(
      BookingsServiceEffect.reserveSeats(showtimeId, userId, seats),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => BookingError.timeout('Seat reservation timed out')),
    );
  }

  /**
   * Release seat reservation
   */
  static releaseSeats(reservationId: string) {
    return Effect.tryPromise({
      try: async () => {
        const { error } = await supabase
          .from('seat_reservations')
          .update({ status: SeatReservationStatus.RELEASED })
          .eq('id', reservationId);

        if (error) {
          throw BookingError.networkError(error);
        }

        return { success: true };
      },
      catch: error => BookingError.networkError(error),
    });
  }

  /**
   * Get paginated bookings
   */
  static getBookingsPaginated(
    userId: string,
    status?: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return Effect.tryPromise({
      try: async () => {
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
          throw BookingError.networkError(error);
        }

        return keysToCamel(data || []) as Booking[];
      },
      catch: error =>
        error instanceof BookingError
          ? error
          : BookingError.networkError(error),
    });
  }

  /**
   * Get paginated bookings with resilience
   */
  static getBookingsPaginatedWithResilience(
    userId: string,
    status?: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return pipe(
      BookingsServiceEffect.getBookingsPaginated(userId, status, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('20 seconds'),
      Effect.mapError(() =>
        BookingError.timeout('Fetching paginated bookings timed out'),
      ),
    );
  }
}

/**
 * Export singleton instance
 */
export const bookingsServiceEffect = BookingsServiceEffect;
