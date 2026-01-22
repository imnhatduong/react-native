/**
 * Wallet Hooks - Effect-TS Implementation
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
import { useEffect } from 'react';

// Constants
import { API_CONFIG, PAGINATION, queryKeys } from '@/constants';

// Layers
import { AppLayer, WalletService } from '@/effect/layers';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';
import { useWalletStore } from '@/features/wallet/store/wallet.effect';

// Types
import { WalletError } from '@/effect/errors';

/**
 * Get wallet (Effect version)
 *
 * @example
 * ```tsx
 * function MyWallet() {
 *   const { data: wallet, isLoading, error } = useWalletEffect()
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <Balance amount={wallet.balance} />
 * }
 * ```
 */
export const useWalletEffect = () => {
  const user = useAuthStore(state => state.user);
  const setWallet = useWalletStore(state => state.setWallet);

  const query = useQuery({
    queryKey: queryKeys.wallet.detail(user?.id),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getWallet(user!.id);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!user,
    staleTime: 30 * 1000, // 30 seconds for fresh balance
    gcTime: API_CONFIG.QUERY_STALE_TIME,
  });

  useEffect(() => {
    if (query.data) {
      setWallet(query.data);
    }
  }, [query.data, setWallet]);

  return query;
};

/**
 * Get wallet transactions (Effect version)
 *
 * @example
 * ```tsx
 * function Transactions() {
 *   const { data: transactions, isLoading } = useTransactionsEffect()
 *
 *   return (
 *     <FlatList
 *       data={transactions}
 *       renderItem={({ item }) => <TransactionCard transaction={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useTransactionsEffect = (limit = PAGINATION.PAGE_LIMIT_MAX) => {
  const user = useAuthStore(state => state.user);

  return useQuery({
    queryKey: queryKeys.wallet.transactions(user?.id),
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getTransactions(user!.id, limit);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    enabled: !!user,
    staleTime: API_CONFIG.BOOKING_STALE_TIME,
  });
};

/**
 * Get infinite transactions (Effect version)
 *
 * @example
 * ```tsx
 * function InfiniteTransactions() {
 *   const { data, fetchNextPage, hasNextPage } = useTransactionsInfiniteEffect()
 *
 *   return (
 *     <FlatList
 *       data={data.pages.flat()}
 *       onEndReached={() => hasNextPage && fetchNextPage()}
 *       renderItem={({ item }) => <TransactionCard transaction={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useTransactionsInfiniteEffect = () => {
  const user = useAuthStore(state => state.user);

  return useInfiniteQuery({
    queryKey: queryKeys.wallet.transactionsInfinite(user?.id),
    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) => {
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getTransactionsPaginated(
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
 * Top up wallet (Effect version)
 *
 * @example
 * ```tsx
 * function TopUpScreen() {
 *   const topUp = useTopUpEffect()
 *   const wallet = useWalletStore(state => state.wallet)
 *
 *   const handleTopUp = (amount: number) => {
 *     topUp.mutate(amount, {
 *       onSuccess: (transaction) => {
 *         toast.success(`Top-up successful! New balance: ${wallet.balance + amount}`)
 *       },
 *       onError: (error) => {
 *         toast.error(error.message)
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={() => handleTopUp(100000)}>Top Up 100K</Button>
 * }
 * ```
 */
export const useTopUpEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const wallet = useWalletStore(state => state.wallet);

  return useMutation({
    mutationFn: (amount: number) => {
      if (!wallet) {
        return Effect.runPromise(Effect.fail(WalletError.notFound()));
      }
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.topUp(wallet.id, amount);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    onMutate: async amount => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });

      // Snapshot previous value
      const previousWallet = queryClient.getQueryData(
        queryKeys.wallet.detail(user?.id),
      );

      // Optimistically update wallet balance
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

      return { previousWallet };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousWallet) {
        queryClient.setQueryData(
          queryKeys.wallet.detail(user?.id),
          context.previousWallet,
        );
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactions(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactionsInfinite(user?.id),
      });
    },
  });
};

/**
 * Process purchase with wallet (Effect version)
 *
 * @example
 * ```tsx
 * function CheckoutScreen() {
 *   const processPurchase = useProcessPurchaseEffect()
 *   const wallet = useWalletStore(state => state.wallet)
 *
 *   const handleCheckout = () => {
 *     processPurchase.mutate(
 *       {
 *         amount: 50000,
 *         bookingId: 'booking-123',
 *         description: 'Movie tickets purchase'
 *       },
 *       {
 *         onSuccess: () => {
 *           router.push('/checkout-success')
 *         },
 *         onError: (error) => {
 *           if (error.message.includes('Insufficient balance')) {
 *             toast.error('Please top up your wallet')
 *           } else {
 *             toast.error(error.message)
 *           }
 *         }
 *       }
 *     )
 *   }
 *
 *   return <Button onPress={handleCheckout}>Pay Now</Button>
 * }
 * ```
 */
export const useProcessPurchaseEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const wallet = useWalletStore(state => state.wallet);

  return useMutation({
    mutationFn: (data: {
      amount: number;
      bookingId: string;
      description: string;
    }) => {
      if (!wallet) {
        return Effect.runPromise(Effect.fail(WalletError.notFound()));
      }
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.processPurchase(
          wallet.id,
          data.amount,
          data.bookingId,
        );
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    onMutate: async data => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });

      // Snapshot previous value
      const previousWallet = queryClient.getQueryData(
        queryKeys.wallet.detail(user?.id),
      );

      // Optimistically update wallet balance
      queryClient.setQueryData(
        queryKeys.wallet.detail(user?.id),
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            balance: old.balance - data.amount,
          };
        },
      );

      return { previousWallet };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousWallet) {
        queryClient.setQueryData(
          queryKeys.wallet.detail(user?.id),
          context.previousWallet,
        );
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactions(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactionsInfinite(user?.id),
      });
    },
  });
};

/**
 * Refund to wallet (Effect version)
 *
 * @example
 * ```tsx
 * function CancelBookingScreen() {
 *   const refund = useRefundEffect()
 *   const wallet = useWalletStore(state => state.wallet)
 *
 *   const handleCancel = () => {
 *     refund.mutate(
 *       {
 *         amount: 50000,
 *         bookingId: 'booking-123'
 *       },
 *       {
 *         onSuccess: () => {
 *           toast.success(`Refunded! New balance: ${wallet.balance + 50000}`)
 *         },
 *         onError: (error) => {
 *           toast.error(error.message)
 *         }
 *       }
 *     )
 *   }
 *
 *   return <Button onPress={handleCancel}>Cancel & Refund</Button>
 * }
 * ```
 */
export const useRefundEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const wallet = useWalletStore(state => state.wallet);

  return useMutation({
    mutationFn: (data: { amount: number; bookingId: string }) => {
      if (!wallet) {
        return Effect.runPromise(Effect.fail(WalletError.notFound()));
      }
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.refund(wallet.id, data.amount, data.bookingId);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
    onMutate: async data => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });

      // Snapshot previous value
      const previousWallet = queryClient.getQueryData(
        queryKeys.wallet.detail(user?.id),
      );

      // Optimistically update wallet balance
      queryClient.setQueryData(
        queryKeys.wallet.detail(user?.id),
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            balance: old.balance + data.amount,
          };
        },
      );

      return { previousWallet };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousWallet) {
        queryClient.setQueryData(
          queryKeys.wallet.detail(user?.id),
          context.previousWallet,
        );
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.detail(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactions(user?.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.wallet.transactionsInfinite(user?.id),
      });
    },
  });
};
