/**
 * Effect-based Auth Hooks
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect } from 'effect';

// Services
import { authServiceEffect } from '@/features/auth/services/auth.effect';

// Error types

// Stores

// Types
import { SignUpData } from '@/features/auth/types/auth';

// Constants
import { ERROR_MESSAGES, MESSAGES, ToastType } from '@/constants';

// Hooks
import { useToastAlert } from '@/hooks/useToast';

// React Query
import { useMutation } from '@tanstack/react-query';

/**
 * Sign up (Effect version)
 *
 * @example
 * ```tsx
 * function SignUpForm() {
 *   const signUp = useSignUpEffect()
 *
 *   const handleSubmit = (data: SignUpData) => {
 *     signUp.mutate(data, {
 *       onSuccess: (user) => {
 *         console.log('User signed up:', user)
 *       },
 *       onError: (error) => {
 *         console.error('Sign up failed:', error.message)
 *       }
 *     })
 *   }
 *
 *   return <Form onSubmit={handleSubmit} />
 * }
 * ```
 */
export const useSignUpEffect = () => {
  const toast = useToastAlert();

  return useMutation({
    mutationFn: (data: SignUpData) =>
      Effect.runPromise(authServiceEffect.signUp(data)),
    onSuccess: () => {
      toast.alert(
        MESSAGES.SIGNUP_SUCCESS,
        MESSAGES.ACCOUNT_VERIFICATION_SUCCESS,
        [],
        {
          type: ToastType.SUCCESS,
        },
      );
    },
    onError: error => {
      toast.alert(
        ERROR_MESSAGES.SIGNUP_FAILED,
        error instanceof Error
          ? error.message
          : ERROR_MESSAGES.CREATE_ACCOUNT_FAILED,
        [],
        {
          type: ToastType.ERROR,
        },
      );
    },
  });
};
