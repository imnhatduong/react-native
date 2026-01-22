/**
 * Wallet Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of wallet operations with:
 * - Type-safe error handling using WalletError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Input validation for amounts and balances
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Supabase
import { supabase } from '@/services/supabase/client';

// Constants
import { PAGINATION } from '@/constants';

// Types
import {
  Wallet,
  WalletTransaction,
  WalletTransactionStatus,
  WalletTransactionType,
} from '@/features/wallet/types/wallet';

// Utils
import { keysToCamel } from '@/utils/convert';

// Error
import { WalletError } from '@/effect/errors';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Wallet Service - Effect-based implementation
 */
export class WalletServiceEffect {
  /**
   * Create a new wallet for a user
   *
   * @example
   * ```typescript
   * const program = Effect.gen(function* () {
   *   const wallet = yield* WalletServiceEffect.createWallet(userId)
   *   return wallet
   * })
   * ```
   */
  static createWallet(userId: string, cardNumber?: string) {
    return Effect.tryPromise({
      try: async () => {
        const { data, error } = await supabase
          .from('wallets')
          .insert({
            user_id: userId,
            balance: 0,
            currency: 'IDR',
            card_number: cardNumber,
            is_active: true,
          })
          .select()
          .single();

        if (error) {
          throw WalletError.transactionFailed('Failed to create wallet', error);
        }

        return keysToCamel(data) as Wallet;
      },
      catch: error =>
        error instanceof WalletError
          ? error
          : WalletError.transactionFailed('Failed to create wallet', error),
    });
  }

  /**
   * Get wallet by user ID
   * Throws WalletError.notFound if wallet doesn't exist
   */
  static getWallet(userId: string) {
    return Effect.tryPromise({
      try: async () => {
        const { data, error } = await supabase
          .from('wallets')
          .select(
            'id, user_id, balance, currency, card_number, is_active, created_at, updated_at',
          )
          .eq('user_id', userId)
          .single();

        if (error) {
          if (error.code === 'PGRST116') {
            throw WalletError.notFound();
          }
          throw WalletError.transactionFailed('Failed to fetch wallet', error);
        }

        const wallet = keysToCamel(data) as Wallet;

        // Check if wallet is active
        if (!wallet.isActive) {
          throw WalletError.inactive(wallet.id);
        }

        return wallet;
      },
      catch: error =>
        error instanceof WalletError
          ? error
          : WalletError.transactionFailed('Failed to get wallet', error),
    });
  }

  /**
   * Get wallet with resilience (retry + timeout)
   */
  static getWalletWithResilience(userId: string) {
    return pipe(
      WalletServiceEffect.getWallet(userId),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() => WalletError.timeout('Wallet fetch timed out')),
    );
  }

  /**
   * Get wallet transactions with booking enrichment
   */
  static getTransactions(userId: string, limit = PAGINATION.PAGE_LIMIT_MAX) {
    return Effect.gen(function* () {
      // Get wallet first
      const wallet = yield* WalletServiceEffect.getWallet(userId);

      // Get transactions for this wallet
      const transactions = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallet_transactions')
            .select(
              `
              id,
              wallet_id,
              transaction_type,
              amount,
              balance_before,
              balance_after,
              description,
              reference_id,
              status,
              created_at
            `,
            )
            .eq('wallet_id', wallet.id)
            .order('created_at', { ascending: false })
            .limit(limit);

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to fetch transactions',
              error,
            );
          }

          return data || [];
        },
        catch: error =>
          WalletError.transactionFailed('Failed to get transactions', error),
      });

      // Enrich transactions with booking data
      // Limit concurrency to prevent overwhelming the database
      const enrichedTransactions = yield* Effect.all(
        (transactions || []).map(transaction =>
          Effect.tryPromise({
            try: async () => {
              // If transaction has a booking reference, fetch booking details
              if (transaction.reference_id) {
                try {
                  const { data: booking } = await supabase
                    .from('bookings')
                    .select(
                      `
                      id,
                      booking_number,
                      total_seats,
                      seat_numbers,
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
                    `,
                    )
                    .eq('id', transaction.reference_id)
                    .single();

                  return {
                    ...transaction,
                    booking: booking || null,
                  };
                } catch {
                  // If booking fetch fails, return transaction without booking
                  return {
                    ...transaction,
                    booking: null,
                  };
                }
              }

              return {
                ...transaction,
                booking: null,
              };
            },
            catch: () => ({
              ...transaction,
              booking: null,
            }),
          }),
        ),
        { concurrency: 5 }, // Limit to 5 concurrent booking fetches
      ).pipe(
        // Catch any errors and convert to WalletError, but return the transactions we got
        Effect.catchAll(() => Effect.succeed(transactions || [])),
      );

      return keysToCamel(enrichedTransactions) as WalletTransaction[];
    });
  }

  /**
   * Get transactions with resilience
   */
  static getTransactionsWithResilience(
    userId: string,
    limit = PAGINATION.PAGE_LIMIT_MAX,
  ) {
    return pipe(
      WalletServiceEffect.getTransactions(userId, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        WalletError.timeout('Fetching transactions timed out'),
      ),
    );
  }

  /**
   * Top up wallet
   * Validates amount and creates transaction
   */
  static topUp(walletId: string, amount: number) {
    return Effect.gen(function* () {
      // Validate amount
      if (amount <= 0) {
        return yield* WalletError.invalidAmount(amount);
      }

      // Get current wallet balance
      const wallet = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallets')
            .select('balance')
            .eq('id', walletId)
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to fetch wallet balance',
              error,
            );
          }

          return data;
        },
        catch: error =>
          error instanceof WalletError
            ? error
            : WalletError.transactionFailed(
                'Failed to get wallet balance',
                error,
              ),
      });

      const balanceBefore = wallet.balance || 0;
      const balanceAfter = balanceBefore + amount;

      // Create transaction
      const transaction = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallet_transactions')
            .insert({
              wallet_id: walletId,
              transaction_type: WalletTransactionType.TOP_UP,
              amount,
              balance_before: balanceBefore,
              balance_after: balanceAfter,
              description: 'Wallet top-up',
              status: WalletTransactionStatus.COMPLETED,
            })
            .select()
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to create top-up transaction',
              error,
            );
          }

          return data;
        },
        catch: error => WalletError.transactionFailed('Top-up failed', error),
      });

      // Update wallet balance
      yield* Effect.tryPromise({
        try: async () => {
          const { error } = await supabase
            .from('wallets')
            .update({
              balance: balanceAfter,
              updated_at: new Date().toISOString(),
            })
            .eq('id', walletId);

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to update wallet balance',
              error,
            );
          }

          return balanceAfter;
        },
        catch: error =>
          WalletError.transactionFailed(
            'Failed to update wallet balance',
            error,
          ),
      });

      return keysToCamel(transaction) as WalletTransaction;
    });
  }

  /**
   * Top up with resilience
   */
  static topUpWithResilience(walletId: string, amount: number) {
    return pipe(
      WalletServiceEffect.topUp(walletId, amount),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.mapError(() => WalletError.timeout('Top-up operation timed out')),
    );
  }

  /**
   * Process purchase (deduct from wallet)
   * Checks sufficient balance before processing
   */
  static processPurchase(
    walletId: string,
    amount: number,
    bookingId: string,
    description: string,
  ) {
    return Effect.gen(function* () {
      // Validate amount
      if (amount <= 0) {
        return yield* WalletError.invalidAmount(amount);
      }

      // Get current wallet balance
      const wallet = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallets')
            .select('balance')
            .eq('id', walletId)
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to fetch wallet balance',
              error,
            );
          }

          return data;
        },
        catch: error =>
          error instanceof WalletError
            ? error
            : WalletError.transactionFailed(
                'Failed to get wallet balance',
                error,
              ),
      });

      const balanceBefore = wallet.balance || 0;

      // Check if sufficient balance
      if (balanceBefore < amount) {
        return yield* WalletError.insufficientBalance(
          amount,
          balanceBefore,
          'IDR',
        );
      }

      const balanceAfter = balanceBefore - amount;

      // Create transaction
      const transaction = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallet_transactions')
            .insert({
              wallet_id: walletId,
              transaction_type: WalletTransactionType.PAYMENT,
              amount: -amount, // Negative for deduction
              balance_before: balanceBefore,
              balance_after: balanceAfter,
              description,
              reference_id: bookingId,
              status: WalletTransactionStatus.COMPLETED,
            })
            .select()
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to create payment transaction',
              error,
            );
          }

          return data;
        },
        catch: error => WalletError.transactionFailed('Payment failed', error),
      });

      // Update wallet balance
      yield* Effect.tryPromise({
        try: async () => {
          const { error } = await supabase
            .from('wallets')
            .update({
              balance: balanceAfter,
              updated_at: new Date().toISOString(),
            })
            .eq('id', walletId);

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to update wallet balance',
              error,
            );
          }

          return balanceAfter;
        },
        catch: error =>
          WalletError.transactionFailed(
            'Failed to update wallet balance',
            error,
          ),
      });

      return keysToCamel(transaction) as WalletTransaction;
    });
  }

  /**
   * Process purchase with resilience
   */
  static processPurchaseWithResilience(
    walletId: string,
    amount: number,
    bookingId: string,
    description: string,
  ) {
    return pipe(
      WalletServiceEffect.processPurchase(
        walletId,
        amount,
        bookingId,
        description,
      ),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.mapError(() =>
        WalletError.timeout('Payment processing timed out'),
      ),
    );
  }

  /**
   * Refund to wallet
   */
  static refund(walletId: string, amount: number, bookingId: string) {
    return Effect.gen(function* () {
      // Validate amount
      if (amount <= 0) {
        return yield* WalletError.invalidAmount(amount);
      }

      // Get current wallet balance
      const wallet = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallets')
            .select('balance')
            .eq('id', walletId)
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to fetch wallet balance',
              error,
            );
          }

          return data;
        },
        catch: error =>
          error instanceof WalletError
            ? error
            : WalletError.transactionFailed(
                'Failed to get wallet balance',
                error,
              ),
      });

      const balanceBefore = wallet.balance || 0;
      const balanceAfter = balanceBefore + amount;

      // Create transaction
      const transaction = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallet_transactions')
            .insert({
              wallet_id: walletId,
              transaction_type: WalletTransactionType.REFUND,
              amount,
              balance_before: balanceBefore,
              balance_after: balanceAfter,
              description: 'Booking refund',
              reference_id: bookingId,
              status: WalletTransactionStatus.COMPLETED,
            })
            .select()
            .single();

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to create refund transaction',
              error,
            );
          }

          return data;
        },
        catch: error => WalletError.transactionFailed('Refund failed', error),
      });

      // Update wallet balance
      yield* Effect.tryPromise({
        try: async () => {
          const { error } = await supabase
            .from('wallets')
            .update({
              balance: balanceAfter,
              updated_at: new Date().toISOString(),
            })
            .eq('id', walletId);

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to update wallet balance',
              error,
            );
          }

          return balanceAfter;
        },
        catch: error =>
          WalletError.transactionFailed(
            'Failed to update wallet balance',
            error,
          ),
      });

      return keysToCamel(transaction) as WalletTransaction;
    });
  }

  /**
   * Refund with resilience
   */
  static refundWithResilience(
    walletId: string,
    amount: number,
    bookingId: string,
  ) {
    return pipe(
      WalletServiceEffect.refund(walletId, amount, bookingId),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.mapError(() => WalletError.timeout('Refund processing timed out')),
    );
  }

  /**
   * Get paginated transactions with booking enrichment
   */
  static getTransactionsPaginated(
    userId: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT_MAX,
  ) {
    return Effect.gen(function* () {
      // Get wallet first
      const wallet = yield* WalletServiceEffect.getWallet(userId);

      // Get paginated transactions
      const transactions = yield* Effect.tryPromise({
        try: async () => {
          const { data, error } = await supabase
            .from('wallet_transactions')
            .select(
              `
              id,
              wallet_id,
              transaction_type,
              amount,
              balance_before,
              balance_after,
              description,
              reference_id,
              status,
              created_at
            `,
            )
            .eq('wallet_id', wallet.id)
            .order('created_at', { ascending: false })
            .range(page * limit, (page + 1) * limit - 1);

          if (error) {
            throw WalletError.transactionFailed(
              'Failed to fetch paginated transactions',
              error,
            );
          }

          return data || [];
        },
        catch: error =>
          WalletError.transactionFailed(
            'Failed to get paginated transactions',
            error,
          ),
      });

      // Enrich with booking data
      // Limit concurrency to prevent overwhelming the database
      const enrichedTransactions = yield* Effect.all(
        (transactions || []).map(transaction =>
          Effect.tryPromise({
            try: async () => {
              if (transaction.reference_id) {
                try {
                  const { data: booking } = await supabase
                    .from('bookings')
                    .select(
                      `
                      id,
                      booking_number,
                      total_seats,
                      seat_numbers,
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
                    `,
                    )
                    .eq('id', transaction.reference_id)
                    .single();

                  return { ...transaction, booking: booking || null };
                } catch {
                  return { ...transaction, booking: null };
                }
              }

              return { ...transaction, booking: null };
            },
            catch: () => ({
              ...transaction,
              booking: null,
            }),
          }),
        ),
        { concurrency: 5 }, // Limit to 5 concurrent booking fetches
      ).pipe(
        // Catch any errors and convert to WalletError, but return the transactions we got
        Effect.catchAll(() =>
          Effect.succeed(
            keysToCamel(transactions || []) as WalletTransaction[],
          ),
        ),
      );

      return keysToCamel(enrichedTransactions) as WalletTransaction[];
    });
  }

  /**
   * Get paginated transactions with resilience
   */
  static getTransactionsPaginatedWithResilience(
    userId: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT_MAX,
  ) {
    return pipe(
      WalletServiceEffect.getTransactionsPaginated(userId, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        WalletError.timeout('Fetching paginated transactions timed out'),
      ),
    );
  }
}

/**
 * Export singleton instance
 */
export const walletServiceEffect = WalletServiceEffect;
