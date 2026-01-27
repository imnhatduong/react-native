/**
 * Ticket Expiration Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of ticket expiration operations with:
 * - Type-safe error handling using TicketError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Automatic ticket expiration checks
 * - Periodic expiration monitoring
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Types
import { TicketStatus } from '@/features/booking/types/booking';

// Supabase
import { supabase } from '@/services/supabase/client';

// Error
import { TicketError } from '@/effect/errors';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Ticket Expiration Service - Effect-based implementation
 */
export class TicketExpirationServiceEffect {
  /**
   * Check and expire tickets that have passed their expiration time
   *
   * Call this when:
   * - App starts
   * - User views tickets list
   * - User views ticket details
   */
  static checkAndExpireTickets() {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase.rpc('trigger_expire_tickets');
          return result;
        },
        catch: error =>
          TicketError.expirationCheckFailed(
            'Failed to trigger ticket expiration',
            error,
          ),
      });

      if (error) {
        return yield* TicketError.expirationCheckFailed(
          'Database error while expiring tickets',
          error,
        );
      }

      const expiredCount = data || 0;

      return expiredCount as number;
    });
  }

  /**
   * Check and expire tickets with resilience
   */
  static checkAndExpireTicketsWithResilience() {
    return pipe(
      TicketExpirationServiceEffect.checkAndExpireTickets(),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.catchAll(error =>
        error._tag === 'TimeoutException'
          ? Effect.fail(
              TicketError.timeout('Ticket expiration check timed out'),
            )
          : Effect.fail(error),
      ),
    );
  }

  /**
   * Check if a specific ticket has expired
   * Returns the computed status
   */
  static checkTicketStatus(ticketId: string) {
    return Effect.gen(function* () {
      // First, trigger expiration check
      yield* TicketExpirationServiceEffect.checkAndExpireTickets();

      // Fetch ticket with booking and showtime
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('tickets')
            .select(
              `
              *,
              booking:bookings!inner(
                expires_at,
                booking_status,
                showtime:showtimes!inner(
                  show_date,
                  show_time,
                  end_time
                )
              )
            `,
            )
            .eq('id', ticketId)
            .single();

          return result;
        },
        catch: error =>
          TicketError.loadFailed('Failed to check ticket status', error),
      });

      if (error || !data) {
        return TicketStatus.EXPIRED;
      }

      // Return current status from database
      return data.status as TicketStatus;
    });
  }

  /**
   * Check ticket status with resilience
   */
  static checkTicketStatusWithResilience(ticketId: string) {
    return pipe(
      TicketExpirationServiceEffect.checkTicketStatus(ticketId),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.catchAll(error =>
        error._tag === 'TimeoutException'
          ? Effect.fail(TicketError.timeout('Ticket status check timed out'))
          : Effect.fail(error),
      ),
    );
  }

  /**
   * Get all expired tickets for a user
   */
  static getExpiredTickets(userId: string) {
    return Effect.gen(function* () {
      // First check for any newly expired tickets
      yield* TicketExpirationServiceEffect.checkAndExpireTickets();

      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('tickets')
            .select(
              `
              *,
              booking:bookings!inner(
                booking_number,
                user_id,
                showtime:showtimes!inner(
                  show_date,
                  show_time,
                  movie:movies(title)
                )
              )
            `,
            )
            .eq('booking.user_id', userId)
            .eq('status', 'expired')
            .order('created_at', { ascending: false });

          return result;
        },
        catch: error =>
          TicketError.loadFailed('Failed to fetch expired tickets', error),
      });

      if (error) {
        return yield* TicketError.loadFailed('Failed to load expired tickets', error);
      }

      return data || [];
    });
  }

  /**
   * Get expired tickets with resilience
   */
  static getExpiredTicketsWithResilience(userId: string) {
    return pipe(
      TicketExpirationServiceEffect.getExpiredTickets(userId),
      Effect.retry(retrySchedule),
      Effect.timeout('20 seconds'),
      Effect.catchAll(error =>
        error._tag === 'TimeoutException'
          ? Effect.fail(
              TicketError.timeout('Fetching expired tickets timed out'),
            )
          : Effect.fail(error),
      ),
    );
  }

  /**
   * Schedule periodic expiration check
   * Call this in app initialization
   *
   * Note: This returns a NodeJS.Timeout for cleanup
   * This is a side effect function, not a pure Effect
   */
  static startPeriodicCheck(intervalMinutes: number = 5): NodeJS.Timeout {
    // Initial check
    Effect.runPromise(
      TicketExpirationServiceEffect.checkAndExpireTicketsWithResilience(),
    ).catch(err => {
      Effect.runPromise(
        Effect.logError('Periodic expiration check failed', { error: err }),
      );
    });

    // Schedule periodic checks
    const interval = setInterval(
      () => {
        Effect.runPromise(
          TicketExpirationServiceEffect.checkAndExpireTicketsWithResilience(),
        ).catch(err => {
          Effect.runPromise(
            Effect.logError('Periodic expiration check failed', { error: err }),
          );
        });
      },
      intervalMinutes * 60 * 1000,
    ) as unknown as NodeJS.Timeout;

    return interval;
  }

  /**
   * Stop periodic check
   *
   * Note: This is a side effect function, not a pure Effect
   */
  static stopPeriodicCheck(interval: NodeJS.Timeout): void {
    clearInterval(interval);
  }
}

/**
 * Export singleton instance
 */
export const ticketExpirationServiceEffect = TicketExpirationServiceEffect;
