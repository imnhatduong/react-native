/**
 * Wallet Store - Effect-TS Implementation
 *
 * This store uses Effect-TS for type-safe state management.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { create } from 'zustand';
import { Effect } from 'effect';

// Types
import { Wallet } from '@/features/wallet/types/wallet';

// Service
import { walletServiceEffect } from '@/features/wallet/services/wallet.effect';

// Error
import { WalletError } from '@/effect/errors';

interface WalletState {
  wallet: Wallet | null;
  isLoading: boolean;

  setWallet: (wallet: Wallet | null) => void;
  setLoading: (loading: boolean) => void;
  updateBalance: (newBalance: number) => void;
  initialize: (userId: string) => Promise<void>;
  reset: () => void;
}

export const useWalletStore = create<WalletState>(set => ({
  wallet: null,
  isLoading: true,

  setWallet: wallet => set({ wallet, isLoading: false }),

  setLoading: isLoading => set({ isLoading }),

  updateBalance: newBalance =>
    set(state => ({
      wallet: state.wallet ? { ...state.wallet, balance: newBalance } : null,
    })),

  initialize: async userId => {
    try {
      set({ isLoading: true });

      const wallet = await Effect.runPromise(
        walletServiceEffect.getWalletWithResilience(userId),
      );

      set({ wallet, isLoading: false });
    } catch (error) {
      // If wallet not found, that's okay - it will be created on first top-up
      if (error instanceof WalletError && error.message.includes('not found')) {
        set({ wallet: null, isLoading: false });
      } else {
        set({ wallet: null, isLoading: false });
        throw error;
      }
    }
  },

  reset: () => set({ wallet: null, isLoading: false }),
}));
