/**
 * Wallet Error - Tagged Error for Wallet Operations
 *
 * This file demonstrates Effect-TS tagged errors for wallet-related operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Wallet errors that can occur during wallet operations
 */
export class WalletError extends Data.TaggedError('WalletError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  /**
   * Error when wallet is not found
   */
  static notFound(walletId?: string) {
    return new WalletError({
      message: walletId ? `Wallet not found: ${walletId}` : 'Wallet not found',
    });
  }

  /**
   * Error when wallet is inactive
   */
  static inactive(walletId?: string) {
    return new WalletError({
      message: walletId
        ? `Wallet is inactive: ${walletId}`
        : 'Wallet is inactive',
    });
  }

  /**
   * Error when balance is insufficient
   */
  static insufficientBalance(
    required: number,
    available: number,
    currency = 'IDR',
  ) {
    return new WalletError({
      message: `Insufficient balance. Required: ${currency} ${required}, Available: ${currency} ${available}`,
    });
  }

  /**
   * Error for transaction failures
   */
  static transactionFailed(message: string, cause?: unknown) {
    return new WalletError({
      message: `Transaction failed: ${message}`,
      cause,
    });
  }

  /**
   * Error for network issues
   */
  static networkError(cause: unknown) {
    return new WalletError({
      message: 'Network error while processing wallet operation',
      cause,
    });
  }

  /**
   * Error for timeout
   */
  static timeout(message = 'Wallet operation timed out. Please try again.') {
    return new WalletError({ message });
  }

  /**
   * Error for invalid amount
   */
  static invalidAmount(amount: number) {
    return new WalletError({
      message: `Invalid amount: ${amount}. Amount must be greater than 0.`,
    });
  }

  /**
   * Error when concurrent operations conflict
   */
  static concurrentOperation(
    message = 'Concurrent wallet operation detected. Please try again.',
  ) {
    return new WalletError({ message });
  }
}
