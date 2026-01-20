/**
 * Ticket Hooks - Effect-TS Implementation
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { Effect } from 'effect';

// Constants
import { API_CONFIG, PAGINATION, queryKeys } from '@/constants';

// Layers
import { AppLayer, TicketService } from '@/effect/layers';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Types
import { Ticket, TicketStatus } from '@/features/booking/types/booking';

/**
 * Get tickets (Effect version)
 *
 * Automatically expires old tickets before fetching
 *
 * @example
 * ```tsx
 * function MyTickets() {
 *   const { data: tickets, isLoading, error } = useTicketsEffect()
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return (
 *     <FlatList
 *       data={tickets}
 *       renderItem={({ item }) => <TicketCard ticket={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useTicketsEffect = () => {
  const user = useAuthStore(state => state.user);

  return useQuery({
    queryKey: queryKeys.tickets.list(user?.id),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* TicketService;
        return yield* service.getTickets(user!.id);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!user,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
  });
};

/**
 * Get infinite tickets (Effect version)
 *
 * @example
 * ```tsx
 * function InfiniteTickets() {
 *   const { data, fetchNextPage, hasNextPage } = useTicketsInfiniteEffect()
 *
 *   return (
 *     <FlatList
 *       data={data.pages.flat()}
 *       onEndReached={() => hasNextPage && fetchNextPage()}
 *       renderItem={({ item }) => <TicketCard ticket={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useTicketsInfiniteEffect = () => {
  const user = useAuthStore(state => state.user);

  return useInfiniteQuery({
    queryKey: queryKeys.tickets.infinite(user?.id),
    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) => {
      const program = Effect.gen(function* () {
        const service = yield* TicketService;
        return yield* service.getTicketsPaginated(
          user!.id,
          pageParam,
          PAGINATION.PAGE_LIMIT_MAX,
        );
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGINATION.PAGE_LIMIT_MAX) return undefined;
      return allPages.length;
    },
    initialPageParam: 0,
    enabled: !!user,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
  });
};

/**
 * Get ticket by ID (Effect version)
 *
 * Automatically checks for expiration before fetching
 *
 * @example
 * ```tsx
 * function TicketDetailScreen({ ticketId }) {
 *   const { data: ticket, isLoading, error } = useTicketEffect(ticketId)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <TicketDetail ticket={ticket} />
 * }
 * ```
 */
export const useTicketEffect = (ticketId: string) => {
  return useQuery({
    queryKey: queryKeys.tickets.detail(ticketId),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* TicketService;
        return yield* service.getTicketById(ticketId);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!ticketId,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
  });
};

/**
 * Validate ticket QR code (Effect version)
 *
 * Used by cinema staff to scan and validate tickets
 *
 * @example
 * ```tsx
 * function TicketScanner() {
 *   const validateTicket = useValidateTicketEffect()
 *
 *   const handleScan = async (qrData: string) => {
 *     try {
 *       const result = await validateTicket.mutateAsync(qrData)
 *
 *       if (result.valid) {
 *         toast.success('Ticket validated successfully!')
 *         // Show ticket details
 *       } else {
 *         toast.error(result.message)
 *       }
 *     } catch (error) {
 *       toast.error(error.message)
 *     }
 *   }
 *
 *   return <QRScanner onScan={handleScan} />
 * }
 * ```
 */
export const useValidateTicketEffect = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (qrData: string) => {
      const program = Effect.gen(function* () {
        const service = yield* TicketService;
        return yield* service.validateTicket(qrData);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onSuccess: result => {
      if (result.valid && result.ticket) {
        // Update ticket status in cache
        queryClient.setQueryData(
          queryKeys.tickets.detail(result.ticket.id),
          (old: Ticket) => ({
            ...old,
            status: TicketStatus.USED,
            scannedAt: new Date().toISOString(),
          }),
        );

        // Invalidate tickets list
        queryClient.invalidateQueries({
          queryKey: queryKeys.tickets.lists(),
        });
      }
    },
  });
};

/**
 * Validate ticket with optimistic updates (Effect version)
 *
 * Shows immediate feedback when scanning tickets
 *
 * @example
 * ```tsx
 * function TicketScannerWithOptimistic() {
 *   const validateTicket = useValidateTicketOptimisticEffect()
 *
 *   const handleScan = (qrData: string) => {
 *     validateTicket.mutate(qrData, {
 *       onSuccess: (result) => {
 *         if (result.valid) {
 *           toast.success(`Welcome! Seat: ${result.ticket.seatNumber}`)
 *         } else {
 *           toast.error(result.message)
 *         }
 *       },
 *       onError: (error) => {
 *         toast.error(error.message)
 *       }
 *     })
 *   }
 *
 *   return <QRScanner onScan={handleScan} />
 * }
 * ```
 */
export const useValidateTicketOptimisticEffect = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (qrData: string) => {
      const program = Effect.gen(function* () {
        const service = yield* TicketService;
        return yield* service.validateTicket(qrData);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onMutate: async qrData => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tickets.all });

      // Parse QR data to get ticket info
      let ticketId: string | null = null;
      try {
        const parsed = JSON.parse(qrData);
        ticketId = parsed.ticket_id || null;
      } catch {
        // If parsing fails, continue without ticket ID
      }

      // Snapshot previous value
      const previousTicket = ticketId
        ? queryClient.getQueryData(queryKeys.tickets.detail(ticketId))
        : null;

      // Optimistically update ticket as scanned
      if (ticketId) {
        queryClient.setQueryData(
          queryKeys.tickets.detail(ticketId),
          (old: any) => {
            if (!old) return old;
            return {
              ...old,
              status: TicketStatus.USED,
              scannedAt: new Date().toISOString(),
            };
          },
        );
      }

      return { previousTicket, ticketId };
    },

    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousTicket && context?.ticketId) {
        queryClient.setQueryData(
          queryKeys.tickets.detail(context.ticketId),
          context.previousTicket,
        );
      }
    },

    onSuccess: result => {
      if (result.valid && result.ticket) {
        // Invalidate to ensure consistency
        queryClient.invalidateQueries({
          queryKey: queryKeys.tickets.lists(),
        });
      }
    },

    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.tickets.all });
    },
  });
};
