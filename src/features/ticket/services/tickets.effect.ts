/**
 * Tickets Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of ticket operations with:
 * - Type-safe error handling using TicketError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Automatic ticket expiration handling
 * - QR code validation
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Types
import { Ticket, TicketStatus } from '@/features/booking/types/booking';

// Utils
import { keysToCamel } from '@/utils/convert';

// Constants
import { ERROR_MESSAGES, MESSAGES, PAGINATION } from '@/constants';

// Supabase
import { supabase } from '@/services/supabase/client';

// Error
import { TicketError } from '@/effect/errors';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Tickets Service - Effect-based implementation
 */
export class TicketsServiceEffect {
  /**
   * Helper method to call database function for expiring old tickets
   */
  static expireOldTickets() {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => await supabase.rpc('trigger_expire_tickets'),
        catch: error => TicketError.expirationCheckFailed(
          'Failed to expire old tickets',
          error,
        ),
      });

      if (error) {
        return yield* TicketError.expirationCheckFailed(
          'Failed to expire old tickets',
          error,
        );
      }

      return (data || 0) as number;
    });
  }

  /**
   * Get tickets for a user
   * Automatically expires old tickets first
   */
  static getTickets(userId: string) {
    return Effect.gen(function* () {
      // First, expire any old tickets
      yield* TicketsServiceEffect.expireOldTickets();

      // Get all bookings for user first (RLS will filter automatically)
      const { data: bookings, error: bookingsError } = yield* Effect.tryPromise(
        {
          try: async () => {
            const result = await supabase
              .from('bookings')
              .select('id')
              .eq('user_id', userId);

            return result;
          },
          catch: error =>
            TicketError.loadFailed('Failed to fetch bookings', error),
        },
      );

      if (bookingsError) {
        return yield* TicketError.loadFailed('Failed to fetch bookings', bookingsError);
      }

      if (!bookings || bookings.length === 0) {
        return [] as Ticket[];
      }

      const bookingIds = bookings.map(b => b.id);

      // Now get tickets for these bookings
      const tickets = yield* Effect.gen(function* () {
        const { data, error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('tickets')
              .select(
                `
                id,
                booking_id,
                seat_number,
                ticket_number,
                qr_code_data,
                price,
                status,
                scanned_at,
                created_at,
                booking:bookings!inner(
                  id,
                  booking_number,
                  booking_status,
                  total_seats,
                  seat_numbers,
                  total_amount,
                  created_at,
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
                )
              `,
              )
              .in('booking_id', bookingIds)
              .order('created_at', { ascending: false });

            return result;
          },
          catch: error =>
            TicketError.loadFailed('Failed to fetch tickets', error),
        });

        if (error) {
          return yield* TicketError.loadFailed('Failed to fetch tickets', error);
        }

        return data || [];
      });

      return keysToCamel(tickets) as Ticket[];
    });
  }

  /**
   * Get tickets with resilience
   */
  static getTicketsWithResilience(userId: string) {
    return pipe(
      TicketsServiceEffect.getTickets(userId),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => TicketError.timeout('Fetching tickets timed out')),
    );
  }

  /**
   * Get ticket by ID
   * Automatically checks for expiration first
   */
  static getTicketById(ticketId: string) {
    return Effect.gen(function* () {
      // First, expire any old tickets
      yield* TicketsServiceEffect.expireOldTickets();

      const ticket = yield* Effect.gen(function* () {
        const { data, error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('tickets')
              .select(
                `
                id,
                booking_id,
                seat_number,
                ticket_number,
                qr_code_data,
                price,
                status,
                scanned_at,
                created_at,
                booking:bookings!inner(
                  id,
                  booking_number,
                  booking_status,
                  user_id,
                  total_seats,
                  seat_numbers,
                  total_amount,
                  payment_status,
                  created_at,
                  showtime:showtimes!inner(
                    id,
                    show_date,
                    show_time,
                    end_time,
                    price,
                    movie:movies!inner(
                      id,
                      title,
                      synopsis,
                      poster_url,
                      genre,
                      duration_minutes,
                      rating,
                      language
                    ),
                    cinema_hall:cinema_halls!inner(
                      id,
                      name,
                      hall_type,
                      total_seats,
                      cinema:cinemas!inner(
                        id,
                        name,
                        city,
                        address,
                        phone_number
                      )
                    )
                  )
                )
              `,
              )
              .eq('id', ticketId)
              .single();

            return result;
          },
          catch: error =>
            TicketError.loadFailed('Failed to get ticket', error),
        });

        if (error) {
          if (error.code === 'PGRST116') {
            return yield* TicketError.notFound(`Ticket not found: ${ticketId}`);
          }
          return yield* TicketError.loadFailed('Failed to fetch ticket', error);
        }

        return data;
      });

      return keysToCamel(ticket) as Ticket;
    });
  }

  /**
   * Get ticket by ID with resilience
   */
  static getTicketByIdWithResilience(ticketId: string) {
    return pipe(
      TicketsServiceEffect.getTicketById(ticketId),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        TicketError.timeout('Fetching ticket details timed out'),
      ),
    );
  }

  /**
   * Validate ticket QR code
   * Checks expiration before validation
   */
  static validateTicket(qrData: string) {
    return Effect.gen(function* () {
      // First, expire any old tickets
      yield* TicketsServiceEffect.expireOldTickets();

      // Parse QR data
      let parsedData;
      try {
        parsedData = JSON.parse(qrData);
      } catch {
        return yield* TicketError.qrCodeInvalid(
          ERROR_MESSAGES.TICKET_INVALID_FORMAT,
        );
      }

      const { booking_id, seat, timestamp } = parsedData;

      if (!booking_id || !seat) {
        return yield* TicketError.qrCodeInvalid(
          ERROR_MESSAGES.TICKET_INVALID_FORMAT,
        );
      }

      // Get ticket with booking info
      const ticket = yield* Effect.gen(function* () {
        const { data, error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('tickets')
              .select(
                `
                *,
                booking:bookings!inner(
                  booking_status,
                  expires_at
                )
              `,
              )
              .eq('booking_id', booking_id)
              .eq('seat_number', seat)
              .single();

            return result;
          },
          catch: error =>
            TicketError.validationFailed('Failed to validate ticket', error),
        });

        if (error || !data) {
          return yield* TicketError.notFound(ERROR_MESSAGES.INVALID_TICKET);
        }

        return data;
      });

      // Check if already scanned
      if (ticket.scanned_at) {
        return yield* TicketError.alreadyUsed(
          ERROR_MESSAGES.TICKET_ALREADY_USED,
        );
      }

      // Check if expired
      if (ticket.status === TicketStatus.EXPIRED) {
        return yield* TicketError.expired(ERROR_MESSAGES.TICKET_EXPIRED);
      }

      // Check booking status
      if (ticket.booking.booking_status === 'cancelled') {
        return yield* TicketError.cancelled('Booking has been cancelled');
      }

      // Update ticket as scanned
      yield* Effect.gen(function* () {
        const { error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('tickets')
              .update({
                scanned_at: new Date().toISOString(),
                status: TicketStatus.USED,
              })
              .eq('id', ticket.id);

            return result;
          },
          catch: error =>
            TicketError.updateFailed('Failed to mark ticket as used', error),
        });

        if (error) {
          return yield* TicketError.updateFailed(
            'Failed to update ticket status',
            error,
          );
        }

        return true;
      });

      return {
        valid: true,
        ticket: keysToCamel(ticket) as Ticket,
        message: MESSAGES.TICKET_VALIDATED_SUCCESS,
      };
    });
  }

  /**
   * Validate ticket with resilience
   */
  static validateTicketWithResilience(qrData: string) {
    return pipe(
      TicketsServiceEffect.validateTicket(qrData),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => TicketError.timeout('Ticket validation timed out')),
    );
  }

  /**
   * Get paginated tickets
   * Automatically checks for expired tickets first
   */
  static getTicketsPaginated(
    userId: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT_MAX,
  ) {
    return Effect.gen(function* () {
      // First, expire any old tickets
      yield* TicketsServiceEffect.expireOldTickets();

      // Get bookings first (RLS filters automatically)
      const { data: bookings, error: bookingsError } = yield* Effect.tryPromise(
        {
          try: async () => {
            const result = await supabase
              .from('bookings')
              .select('id')
              .eq('user_id', userId);

            return result;
          },
          catch: error =>
            TicketError.loadFailed('Failed to fetch bookings', error),
        },
      );

      if (bookingsError) {
        return yield* TicketError.loadFailed('Failed to fetch bookings', bookingsError);
      }

      if (!bookings || bookings.length === 0) {
        return [] as Ticket[];
      }

      const bookingIds = bookings.map(b => b.id);

      // Get paginated tickets
      const tickets = yield* Effect.gen(function* () {
        const { data, error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('tickets')
              .select(
                `
                id,
                booking_id,
                seat_number,
                ticket_number,
                qr_code_data,
                price,
                status,
                scanned_at,
                created_at,
                booking:bookings!inner(
                  id,
                  booking_number,
                  total_seats,
                  seat_numbers,
                  created_at,
                  showtime:showtimes!inner(
                    id,
                    show_date,
                    show_time,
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
                )
              `,
              )
              .in('booking_id', bookingIds)
              .order('created_at', { ascending: false })
              .range(page * limit, (page + 1) * limit - 1);

            return result;
          },
          catch: error =>
            TicketError.paginationFailed(
              'Failed to get paginated tickets',
              error,
            ),
        });

        if (error) {
          return yield* TicketError.paginationFailed(
            'Failed to fetch paginated tickets',
            error,
          );
        }

        return data || [];
      });

      return keysToCamel(tickets) as Ticket[];
    });
  }

  /**
   * Get paginated tickets with resilience
   */
  static getTicketsPaginatedWithResilience(
    userId: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT_MAX,
  ) {
    return pipe(
      TicketsServiceEffect.getTicketsPaginated(userId, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        TicketError.timeout('Fetching paginated tickets timed out'),
      ),
    );
  }
}

/**
 * Export singleton instance
 */
export const ticketsServiceEffect = TicketsServiceEffect;
