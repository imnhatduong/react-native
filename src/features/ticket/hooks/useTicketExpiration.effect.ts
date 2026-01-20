/**
 * Ticket Expiration Hook - Effect-TS Implementation
 *
 * This hook uses Effect-TS for type-safe error handling with ticket expiration.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useQueryClient } from '@tanstack/react-query';
import { Effect } from 'effect';
import { useCallback, useEffect } from 'react';

// Layers
import { AppLayer, TicketExpirationService } from '@/effect/layers';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Constants
import { queryKeys } from '@/constants';

// Types
import { TicketStatus } from '@/features/booking/types/booking';

/**
 * useTicketExpirationEffect - Hook for managing ticket expiration
 *
 * This hook provides:
 * - Automatic ticket expiration checks
 * - Periodic monitoring (every 5 minutes)
 * - Query invalidation when tickets expire
 * - Individual ticket status checking
 *
 * @example
 * ```tsx
 * function MyTicketScreen() {
 *   const { checkExpiredTickets, checkTicketStatus } = useTicketExpirationEffect()
 *
 *   useFocusEffect(
 *     useCallback(() => {
 *       checkExpiredTickets()
 *     }, [checkExpiredTickets])
 *   )
 *
 *   return <TicketList />
 * }
 * ```
 */
export const useTicketExpirationEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  /**
   * Check and expire tickets
   */
  const checkExpiredTickets = useCallback(async () => {
    if (!user?.id) return 0;

    try {
      const program = Effect.gen(function* () {
        const service = yield* TicketExpirationService;
        return yield* service.checkAndExpireTicketsWithResilience();
      });
      const expiredCount = await Effect.runPromise(
        Effect.provide(program, AppLayer),
      );

      if (expiredCount > 0) {
        // Invalidate queries to refresh UI
        queryClient.invalidateQueries({
          queryKey: queryKeys.tickets.all,
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.bookings.all,
        });
      }

      return expiredCount;
    } catch (error) {
      console.error('Failed to check expired tickets:', error);
      return 0;
    }
  }, [user?.id, queryClient]);

  /**
   * Check specific ticket status
   */
  const checkTicketStatus = useCallback(
    async (ticketId: string) => {
      try {
        const program = Effect.gen(function* () {
          const service = yield* TicketExpirationService;
          return yield* service.checkTicketStatusWithResilience(ticketId);
        });
        const status = await Effect.runPromise(
          Effect.provide(program, AppLayer),
        );

        // Invalidate queries if status changed
        if (status === TicketStatus.EXPIRED) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.tickets.detail(ticketId),
          });
          queryClient.invalidateQueries({
            queryKey: queryKeys.tickets.all,
          });
        }

        return status;
      } catch (error) {
        console.error('Failed to check ticket status:', error);
        return TicketStatus.EXPIRED;
      }
    },
    [queryClient],
  );

  /**
   * Get expired tickets for user
   */
  const getExpiredTickets = useCallback(async (userId: string) => {
    try {
      const program = Effect.gen(function* () {
        const service = yield* TicketExpirationService;
        return yield* service.getExpiredTicketsWithResilience(userId);
      });
      const expiredTickets = await Effect.runPromise(
        Effect.provide(program, AppLayer),
      );

      return expiredTickets;
    } catch (error) {
      console.error('Failed to get expired tickets:', error);
      return [];
    }
  }, []);

  /**
   * Auto-check on mount and periodically
   */
  useEffect(() => {
    if (!user?.id) return;

    // Initial check
    checkExpiredTickets();

    // Start periodic check (every 5 minutes)
    const program = Effect.gen(function* () {
      const service = yield* TicketExpirationService;
      return yield* service.startPeriodicCheck(5);
    });
    const interval = Effect.runSync(Effect.provide(program, AppLayer));

    // Cleanup on unmount
    return () => {
      const stopProgram = Effect.gen(function* () {
        const service = yield* TicketExpirationService;
        return yield* service.stopPeriodicCheck(interval);
      });
      Effect.runSync(Effect.provide(stopProgram, AppLayer));
    };
  }, [user?.id, checkExpiredTickets]);

  return {
    checkExpiredTickets,
    checkTicketStatus,
    getExpiredTickets,
  };
};
