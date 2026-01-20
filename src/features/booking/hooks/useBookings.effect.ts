/**
 * Booking Hooks - Effect-TS Implementation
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
import { AppLayer, BookingService } from '@/effect/layers';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';
import { useWalletStore } from '@/features/wallet/store/wallet.effect';

// Utils
import { generateUUIDSync } from '@/utils/uuid';

// Types
import { BookingError } from '@/effect';
import { CreateBookingData } from '@/features/booking/services/booking';
import {
  Booking,
  BookingStatus,
  InfiniteBookingsData,
} from '@/features/booking/types/booking';
import { Showtime } from '@/features/booking/types/cinema';

/**
 * Get bookings (Effect version)
 *
 * @example
 * ```tsx
 * function MyBookings() {
 *   const { data: bookings, isLoading, error } = useBookingsEffect('active')
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <BookingList bookings={bookings} />
 * }
 * ```
 */
export const useBookingsEffect = (status?: string) => {
  const user = useAuthStore(state => state.user);

  return useQuery({
    queryKey: queryKeys.bookings.list(user?.id, status),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookings(user!.id, status);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!user,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
    gcTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get infinite bookings (Effect version)
 *
 * @example
 * ```tsx
 * function InfiniteBookings() {
 *   const { data, fetchNextPage, hasNextPage } = useBookingsInfiniteEffect()
 *
 *   return (
 *     <FlatList
 *       data={data.pages.flat()}
 *       onEndReached={() => hasNextPage && fetchNextPage()}
 *       renderItem={({ item }) => <BookingCard booking={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useBookingsInfiniteEffect = (status?: string) => {
  const user = useAuthStore(state => state.user);

  return useInfiniteQuery({
    queryKey: queryKeys.bookings.infinite(user?.id, status),
    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) => {
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookingsPaginated(
          user!.id,
          status,
          pageParam,
          PAGINATION.PAGE_LIMIT,
        );
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGINATION.PAGE_LIMIT) return undefined;
      return allPages.length;
    },
    initialPageParam: PAGINATION.PAGE_OFFSET,
    enabled: !!user,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
    gcTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get booking by ID (Effect version)
 *
 * @example
 * ```tsx
 * function BookingDetail({ bookingId }) {
 *   const { data: booking, isLoading, error } = useBookingEffect(bookingId)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <BookingDetail booking={booking} />
 * }
 * ```
 */
export const useBookingEffect = (bookingId: string) => {
  return useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookingById(bookingId);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!bookingId,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
    gcTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Create booking (Effect version)
 *
 * Handles optimistic updates for booking list, wallet balance, and infinite queries
 *
 * @example
 * ```tsx
 * function CheckoutScreen({ bookingData }) {
 *   const createBooking = useCreateBookingEffect()
 *   const router = useRouter()
 *
 *   const handleCheckout = () => {
 *     createBooking.mutate(bookingData, {
 *       onSuccess: (booking) => {
 *         router.push(`/checkout-success/${booking.id}`)
 *       },
 *       onError: (error) => {
 *         if (error.message.includes('Insufficient balance')) {
 *           toast.error('Please top up your wallet')
 *           router.push('/top-up')
 *         } else {
 *           toast.error(error.message)
 *         }
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleCheckout}>Pay Now</Button>
 * }
 * ```
 */
export const useCreateBookingEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const wallet = useWalletStore(state => state.wallet);
  const resetBooking = useQueryClient; // Assuming reset is a store action

  return useMutation({
    mutationFn: (data: Omit<CreateBookingData, 'walletId'>) => {
      console.log('[useCreateBookingEffect] Wallet state:', {
        hasWallet: !!wallet,
        walletId: wallet?.id,
        walletBalance: wallet?.balance,
      });

      if (!wallet) {
        console.error('[useCreateBookingEffect] Wallet not found in store');
        return Effect.runPromise(
          Effect.fail(BookingError.paymentFailed('Wallet not found')),
        );
      }

      console.log('[useCreateBookingEffect] Creating booking with data:', {
        ...data,
        walletId: wallet.id,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.createBooking({
          ...data,
          walletId: wallet.id,
        });
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onMutate: async newBooking => {
      // Cancel ongoing queries to avoid race conditions
      await queryClient.cancelQueries({
        queryKey: queryKeys.bookings.lists(),
      });

      await queryClient.cancelQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });

      // Snapshot previous values
      const previousBookings = queryClient.getQueryData(
        queryKeys.bookings.list(user?.id),
      );

      const previousWallet = queryClient.getQueryData(
        queryKeys.wallet.detail(user?.id),
      );

      // Optimistically add booking to normal list
      queryClient.setQueryData(
        queryKeys.bookings.list(user?.id),
        (old: Booking[]) => {
          if (!old) return old;

          const optimisticBooking = {
            id: generateUUIDSync(), // temporary ID
            ...newBooking,
            bookingNumber: generateUUIDSync(),
            bookingStatus: BookingStatus.ACTIVE,
            createdAt: new Date().toISOString(),
          };

          return [optimisticBooking, ...old];
        },
      );

      // Optimistically update INFINITE QUERY
      queryClient.setQueryData(
        queryKeys.bookings.infinite(user?.id),
        (old: InfiniteBookingsData) => {
          if (!old?.pages) return old;

          const optimisticBooking = {
            id: generateUUIDSync(),
            ...newBooking,
            bookingNumber: generateUUIDSync(),
            bookingStatus: BookingStatus.ACTIVE,
            createdAt: new Date().toISOString(),
          };

          return {
            ...old,
            pages: [
              [optimisticBooking, ...old.pages[0]],
              ...old.pages.slice(1),
            ],
          };
        },
      );

      // Optimistically deduct wallet balance
      queryClient.setQueryData(
        queryKeys.wallet.detail(user?.id),
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            balance: old.balance - newBooking.totalAmount,
          };
        },
      );

      return { previousBookings, previousWallet };
    },

    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousBookings) {
        queryClient.setQueryData(
          queryKeys.bookings.list(user?.id),
          context.previousBookings,
        );
      }

      if (context?.previousWallet) {
        queryClient.setQueryData(
          queryKeys.wallet.detail(user?.id),
          context.previousWallet,
        );
      }

      // Ensure infinite query is consistent
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.infinite(user?.id),
      });
    },

    onSuccess: data => {
      // Add real booking to cache
      queryClient.setQueryData(queryKeys.bookings.detail(data.id), data);
    },

    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.all,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.all,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.tickets.all,
      });
    },
  });
};

/**
 * Cancel booking (Effect version)
 *
 * Handles optimistic updates and automatic refund
 *
 * @example
 * ```tsx
 * function CancelBookingButton({ bookingId, amount }) {
 *   const cancelBooking = useCancelBookingEffect()
 *
 *   const handleCancel = () => {
 *     cancelBooking.mutate(
 *       { bookingId, amount },
 *       {
 *         onSuccess: () => {
 *           toast.success('Booking cancelled and refunded')
 *         },
 *         onError: (error) => {
 *           toast.error(error.message)
 *         }
 *       }
 *     )
 *   }
 *
 *   return <Button onPress={handleCancel}>Cancel Booking</Button>
 * }
 * ```
 */
export const useCancelBookingEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const wallet = useWalletStore(state => state.wallet);

  return useMutation({
    mutationFn: async ({
      bookingId,
      amount,
    }: {
      bookingId: string;
      amount: number;
    }) => {
      // Cancel booking (includes refund via RPC)
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.cancelBooking(bookingId);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onMutate: async ({ bookingId, amount }) => {
      // Cancel queries
      await queryClient.cancelQueries({
        queryKey: queryKeys.bookings.lists(),
      });
      await queryClient.cancelQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });

      // Snapshots
      const previousBookings = queryClient.getQueryData(
        queryKeys.bookings.list(user?.id),
      );
      const previousInfiniteBookings = queryClient.getQueryData(
        queryKeys.bookings.infinite(user?.id),
      );
      const previousWallet = queryClient.getQueryData(
        queryKeys.wallet.detail(user?.id),
      );

      // Optimistic updates for list
      queryClient.setQueryData(
        queryKeys.bookings.list(user?.id),
        (old: Booking[]) => {
          if (!old) return old;
          return old.map(booking =>
            booking.id === bookingId
              ? { ...booking, bookingStatus: BookingStatus.CANCELLED }
              : booking,
          );
        },
      );

      // Optimistic updates for infinite query
      queryClient.setQueryData(
        queryKeys.bookings.infinite(user?.id),
        (old: InfiniteBookingsData) => {
          if (!old?.pages) return old;
          return {
            ...old,
            pages: old.pages.map(page =>
              page.map(booking =>
                booking.id === bookingId
                  ? { ...booking, bookingStatus: BookingStatus.CANCELLED }
                  : booking,
              ),
            ),
          };
        },
      );

      // Optimistic wallet update
      queryClient.setQueryData(
        queryKeys.wallet.detail(user?.id),
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            balance: old.balance + amount,
          };
        },
      );

      return { previousBookings, previousInfiniteBookings, previousWallet };
    },

    onError: (err, variables, context) => {
      // Rollback all changes
      if (context?.previousBookings) {
        queryClient.setQueryData(
          queryKeys.bookings.list(user?.id),
          context.previousBookings,
        );
      }

      if (context?.previousInfiniteBookings) {
        queryClient.setQueryData(
          queryKeys.bookings.infinite(user?.id),
          context.previousInfiniteBookings,
        );
      }

      if (context?.previousWallet) {
        queryClient.setQueryData(
          queryKeys.wallet.detail(user?.id),
          context.previousWallet,
        );
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
    },
  });
};

/**
 * Reserve seats (Effect version)
 *
 * @example
 * ```tsx
 * function SeatsScreen({ showtimeId, seats }) {
 *   const reserveSeats = useReserveSeatsEffect()
 *   const router = useRouter()
 *
 *   const handleReserve = () => {
 *     reserveSeats.mutate(
 *       { showtimeId, seats },
 *       {
 *         onSuccess: (reservation) => {
 *           // Navigate to checkout
 *           router.push('/checkout')
 *         },
 *         onError: (error) => {
 *           if (error.message.includes('no longer available')) {
 *             toast.error('Selected seats are no longer available')
 *           } else {
 *             toast.error(error.message)
 *           }
 *         }
 *       }
 *     )
 *   }
 *
 *   return <Button onPress={handleReserve}>Reserve Seats</Button>
 * }
 * ```
 */
export const useReserveSeatsEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const setReservationId = useQueryClient; // Assuming this is from a store

  return useMutation({
    mutationFn: ({
      showtimeId,
      seats,
    }: {
      showtimeId: string;
      seats: string[];
    }) => {
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.reserveSeats(showtimeId, user!.id, seats);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onSuccess: data => {
      // Store reservation ID (commented as it requires booking store)
      // if (setReservationId) {
      //   setReservationId(data.id);
      // }

      // Auto-release after timeout (commented as it requires booking store)
      // setTimeout(() => {
      //   if (setReservationId) {
      //     setReservationId(null);
      //   }
      // }, 10 * 60 * 1000); // 10 minutes

      // Optimistically reduce available seats
      queryClient.setQueryData(
        queryKeys.showtimes.detail(data.showtimeId),
        (old: Showtime) => ({
          ...old,
          availableSeats: old.availableSeats - data.seatNumbers.length,
        }),
      );
    },
  });
};

/**
 * Release seat reservation (Effect version)
 *
 * @example
 * ```tsx
 * function CancelReservationButton({ reservationId }) {
 *   const releaseSeats = useReleaseSeatsEffect()
 *
 *   const handleRelease = () => {
 *     releaseSeats.mutate(reservationId, {
 *       onSuccess: () => {
 *         toast.success('Reservation released')
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleRelease}>Release Seats</Button>
 * }
 * ```
 */
export const useReleaseSeatsEffect = () => {
  const queryClient = useQueryClient();
  // Note: setReservationId would come from booking store

  return useMutation({
    mutationFn: (reservationId: string) => {
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.releaseSeats(reservationId);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

    onSuccess: () => {
      // if (setReservationId) {
      //   setReservationId(null);
      // }
      queryClient.invalidateQueries({
        queryKey: queryKeys.showtimes.all,
      });
    },
  });
};
