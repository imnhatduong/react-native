/**
 * Ticket Expiration Hook - Effect-TS Implementation
 *
 * This hook uses Effect-TS for type-safe error handling with ticket expiration.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import { Effect } from 'effect';

// Services
import { ticketExpirationServiceEffect } from '../services/ticketExpiration.effect';

// Stores
import { useAuthStore } from '@/features/auth/store/auth';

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
      const expiredCount = await Effect.runPromise(
        ticketExpirationServiceEffect.checkAndExpireTicketsWithResilience(),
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
        const status = await Effect.runPromise(
          ticketExpirationServiceEffect.checkTicketStatusWithResilience(
            ticketId,
          ),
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
  const getExpiredTickets = useCallback(
    async (userId: string) => {
      try {
        const expiredTickets = await Effect.runPromise(
          ticketExpirationServiceEffect.getExpiredTicketsWithResilience(
            userId,
          ),
        );

        return expiredTickets;
      } catch (error) {
        console.error('Failed to get expired tickets:', error);
        return [];
      }
    },
    [],
  );

  /**
   * Auto-check on mount and periodically
   */
  useEffect(() => {
    if (!user?.id) return;

    // Initial check
    checkExpiredTickets();

    // Start periodic check (every 5 minutes)
    const interval = ticketExpirationServiceEffect.startPeriodicCheck(5);

    // Cleanup on unmount
    return () => {
      ticketExpirationServiceEffect.stopPeriodicCheck(interval);
    };
  }, [user?.id, checkExpiredTickets]);

  return {
    checkExpiredTickets,
    checkTicketStatus,
    getExpiredTickets,
  };
};
