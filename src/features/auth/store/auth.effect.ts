/**
 * Effect-based Auth Store
 *
 * This store uses Effect-TS for type-safe error handling in auth state management.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect } from 'effect';
import { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

// Service
import { authServiceEffect } from '@/features/auth/services/auth.effect';

// Store
import { secureStorage } from '@/services/storage/secure';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSigningUp: boolean;

  setSigningUp: (isSigningUp: boolean) => void;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  reset: () => void;
}

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
  isSigningUp: false,

  setSigningUp: isSigningUp => set({ isSigningUp }),

  setUser: user => set({ user, isAuthenticated: !!user }),

  setSession: session =>
    set({
      session,
      user: session?.user || null,
      isAuthenticated: !!session?.user,
    }),

  setLoading: isLoading => set({ isLoading }),

  /**
   * Initialize auth state from storage
   *
   * Uses Effect for type-safe error handling
   */
  initialize: async () => {
    try {
      set({ isLoading: true });
      const session = await Effect.runPromise(authServiceEffect.getSession());

      if (session) {
        set({
          session,
          user: session.user,
          isAuthenticated: true,
        });
      }
    } catch {
      set({ user: null, session: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  /**
   * Sign out user
   *
   * Uses Effect for type-safe error handling
   */
  signOut: async () => {
    try {
      await Effect.runPromise(authServiceEffect.signOut());
      await secureStorage.clear();
      set({
        user: null,
        session: null,
        isAuthenticated: false,
      });
    } catch (error) {
      throw error;
    }
  },

  reset: () =>
    set({
      user: null,
      session: null,
      isLoading: false,
      isAuthenticated: false,
    }),
}));
