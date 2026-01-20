/**
 * Auth Service Layer Implementation
 *
 * This layer wraps the existing AuthServiceEffect to enable dependency injection.
 * The original AuthServiceEffect class remains unchanged and can still be used directly.
 */

import { AuthServiceEffect } from '@/features/auth/services/auth.effect';
import type {
  ChangePasswordData,
  SignInData,
  SignUpData,
} from '@/features/auth/types/auth';
import type { AuthSession } from '@/effect/types/common';
import { Effect, Layer } from 'effect';
import { AuthService } from '../services';

export const AuthServiceLive = Layer.effect(
  AuthService,
  Effect.gen(function* () {
    return {
      signUp: (data: SignUpData) =>
        Effect.map(AuthServiceEffect.signUp(data), (authData) => {
          if (!authData) return null;
          return { user: authData.user, session: authData.session } as AuthSession;
        }),
      signIn: (data: SignInData) =>
        Effect.map(AuthServiceEffect.signIn(data), (authData) => {
          if (!authData) return null;
          return { user: authData.user, session: authData.session } as AuthSession;
        }),
      signInWithResilience: (data: SignInData) =>
        Effect.map(AuthServiceEffect.signInWithResilience(data), (authData) => {
          if (!authData) return null;
          return { user: authData.user, session: authData.session } as AuthSession;
        }),
      signInWithGoogle: () =>
        Effect.map(AuthServiceEffect.signInWithGoogle(), (authData) => {
          if (!authData) return null;
          return { user: authData.user, session: authData.session } as AuthSession;
        }),
      signInWithFacebook: () =>
        Effect.map(AuthServiceEffect.signInWithFacebook(), (authData) => {
          if (!authData) return null;
          return { user: authData.user, session: authData.session } as AuthSession;
        }),
      signOut: () => AuthServiceEffect.signOut(),
      getSession: () =>
        Effect.map(AuthServiceEffect.getSession(), (session) => {
          if (!session) return null;
          return { user: session.user, session } as AuthSession;
        }),
      refreshSession: () =>
        Effect.map(AuthServiceEffect.refreshSession(), (session) => {
          if (!session) return null;
          return { user: session.user, session } as AuthSession;
        }),
      resetPassword: (email: string) => AuthServiceEffect.resetPassword(email),
      updatePassword: (newPassword: string) =>
        AuthServiceEffect.updatePassword(newPassword),
      verifyCurrentPassword: (email: string, password: string) =>
        AuthServiceEffect.verifyCurrentPassword(email, password),
      changePassword: (data: ChangePasswordData) =>
        AuthServiceEffect.changePassword(
          undefined,
          data.currentPassword,
          data.newPassword,
        ),
    } as const;
  }),
);
