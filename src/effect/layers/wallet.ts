/**
 * Wallet Layer Implementation
 *
 * This layer wraps the existing WalletServiceEffect to enable dependency injection.
 * The original WalletServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { WalletService } from '../services'
import { WalletServiceEffect } from '@/features/wallet/services/wallet.effect'

export const WalletServiceLive = Layer.effect(
  WalletService,
  Effect.gen(function* () {
    return {
      createWallet: (userId: string, cardNumber?: string) =>
        WalletServiceEffect.createWallet(userId, cardNumber),
      getWallet: (userId: string) => WalletServiceEffect.getWallet(userId),
      getWalletWithResilience: (userId: string) =>
        WalletServiceEffect.getWalletWithResilience(userId),
      getTransactions: (walletId: string, page?: number, pageSize?: number) =>
        WalletServiceEffect.getTransactionsPaginated(walletId, page, pageSize),
      getTransactionsWithResilience: (walletId: string, page?: number, pageSize?: number) =>
        WalletServiceEffect.getTransactionsPaginatedWithResilience(walletId, page, pageSize),
      getTransactionsPaginated: (
        walletId: string,
        page?: number,
        pageSize?: number,
      ) => WalletServiceEffect.getTransactionsPaginated(walletId, page, pageSize),
      getTransactionsPaginatedWithResilience: (
        walletId: string,
        page?: number,
        pageSize?: number,
      ) => WalletServiceEffect.getTransactionsPaginatedWithResilience(walletId, page, pageSize),
      topUp: (walletId: string, amount: number) =>
        WalletServiceEffect.topUp(walletId, amount),
      topUpWithResilience: (walletId: string, amount: number) =>
        WalletServiceEffect.topUpWithResilience(walletId, amount),
      processPurchase: (
        walletId: string,
        amount: number,
        bookingId: string,
      ) => WalletServiceEffect.processPurchase(walletId, amount, bookingId, 'Movie ticket purchase'),
      processPurchaseWithResilience: (
        walletId: string,
        amount: number,
        bookingId: string,
      ) =>
        WalletServiceEffect.processPurchaseWithResilience(
          walletId,
          amount,
          bookingId,
          'Movie ticket purchase',
        ),
      refund: (
        walletId: string,
        amount: number,
        bookingId: string,
      ) => WalletServiceEffect.refund(walletId, amount, bookingId),
      refundWithResilience: (
        walletId: string,
        amount: number,
        bookingId: string,
      ) =>
        WalletServiceEffect.refundWithResilience(walletId, amount, bookingId),
    } as const
  }),
)
