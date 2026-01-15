/**
 * Effect-based Session Hooks
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { Effect } from 'effect';

// Constants
import { API_CONFIG, ERROR_MESSAGES, MESSAGES } from '@/constants';

// Service
import { authServiceEffect } from '@/features/auth/services/auth.effect';

// Store
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Types
import { AuthError } from '@/effect';
import { ChangePasswordData } from '@/features/auth/types/auth';
import { useToastAlert } from './useToast';

/**
 * Get session (Effect version)
 *
 * @example
 * ```tsx
 * function SessionChecker() {
 *   const { data: session, isLoading } = useSessionEffect()
 *
 *   if (isLoading) return <Loading />
 *   if (!session) return <NotAuthenticated />
 *
 *   return <Authenticated user={session.user} />
 * }
 * ```
 */
export const useSessionEffect = () => {
  return useQuery({
    queryKey: ['session'],
    queryFn: () => Effect.runPromise(authServiceEffect.getSession()),
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Refresh session (Effect version)
 *
 * @example
 * ```tsx
 * function SessionRefresher() {
 *   const refreshSession = useRefreshSessionEffect()
 *
 *   const handleRefresh = () => {
 *     refreshSession.mutate(undefined, {
 *       onSuccess: () => console.log('Session refreshed')
 *     })
 *   }
 *
 *   return <Button onPress={handleRefresh}>Refresh</Button>
 * }
 * ```
 */
export const useRefreshSessionEffect = () => {
  return useMutation({
    mutationFn: () => Effect.runPromise(authServiceEffect.refreshSession()),
  });
};

/**
 * Reset password (Effect version)
 *
 * Sends reset link to user's email
 *
 * @example
 * ```tsx
 * function ForgotPassword() {
 *   const resetPassword = useResetPasswordEffect()
 *
 *   const handleSubmit = (email: string) => {
 *     resetPassword.mutate(email, {
 *       onSuccess: () => console.log('Reset email sent')
 *     })
 *   }
 *
 *   return <Form onSubmit={handleSubmit} />
 * }
 * ```
 */
export const useResetPasswordEffect = () => {
  const toast = useToastAlert();

  return useMutation({
    mutationFn: (email: string) =>
      Effect.runPromise(authServiceEffect.resetPassword(email)),

    onSuccess: () => {
      toast.success('Password reset email sent');
    },

    onError: error => {
      toast.error(
        error instanceof AuthError
          ? error.message
          : ERROR_MESSAGES.SOMETHING_WENT_WRONG,
      );
    },
  });
};

/**
 * Change password (Effect version)
 *
 * Verifies current password before allowing update
 *
 * @example
 * ```tsx
 * function ChangePassword() {
 *   const changePassword = useChangePasswordEffect()
 *   const user = useAuthStore(state => state.user)
 *
 *   const handleSubmit = (data: ChangePasswordData) => {
 *     changePassword.mutate(data, {
 *       onSuccess: () => console.log('Password updated')
 *     })
 *   }
 *
 *   return <Form onSubmit={handleSubmit} />
 * }
 * ```
 */

export const useChangePasswordEffect = () => {
  const toast = useToastAlert();
  const user = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: (data: ChangePasswordData) => {
      return Effect.runPromise(
        authServiceEffect.changePassword(
          user?.email,
          data.currentPassword,
          data.newPassword,
        ),
      );
    },
    onSuccess: () => {
      toast.success(MESSAGES.PASSWORD_UPDATE_SUCCESS);
    },
    onError: error => {
      toast.error(
        error instanceof AuthError
          ? error.message
          : ERROR_MESSAGES.UPDATE_PASSWORD_FAILED,
      );
    },
  });
};
