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
import { AuthError } from '@/effect/errors/auth';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Types
import { SignInData } from '@/features/auth/types/auth';

// Constants
import { ERROR_MESSAGES, MESSAGES } from '@/constants';

// Hooks
import { useToastAlert } from '@/hooks/useToast';

// React Query
import { useMutation } from '@tanstack/react-query';

/**
 * Sign in (Effect version)
 *
 * @example
 * ```tsx
 * function SignInForm() {
 *   const signIn = useSignInEffect()
 *
 *   const handleSubmit = (data: SignInData) => {
 *     signIn.mutate(data, {
 *       onSuccess: (user) => {
 *         console.log('User signed in:', user)
 *       },
 *       onError: (error) => {
 *         console.error('Sign in failed:', error.message)
 *       }
 *     })
 *   }
 *
 *   return <Form onSubmit={handleSubmit} />
 * }
 * ```
 */
export const useSignInEffect = () => {
  const setSession = useAuthStore(state => state.setSession);
  const toast = useToastAlert();

  return useMutation({
    mutationFn: (data: SignInData) =>
      Effect.runPromise(authServiceEffect.signInWithResilience(data)),
    onSuccess: (data: any) => {
      toast.success(MESSAGES.SIGNIN_SUCCESS);
      setSession(data.session);
    },
    onError: error => {
      toast.error(
        error instanceof AuthError
          ? error.message
          : ERROR_MESSAGES.INVALID_EMAIL_PASSWORD,
      );
    },
  });
};

/**
 * Sign in with Google (Effect version)
 *
 * @example
 * ```tsx
 * function GoogleSignInButton() {
 *   const signInWithGoogle = useSignInWithGoogleEffect()
 *
 *   const handleGoogleSignIn = () => {
 *     signInWithGoogle.mutate(undefined, {
 *       onSuccess: (user) => {
 *         console.log('Signed in with Google:', user)
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleGoogleSignIn}>Sign in with Google</Button>
 * }
 * ```
 */
export const useSignInWithGoogleEffect = () => {
  const setSession = useAuthStore(state => state.setSession);
  const toast = useToastAlert();

  return useMutation({
    mutationFn: () => Effect.runPromise(authServiceEffect.signInWithGoogle()),
    onSuccess: (data: any) => {
      if (data?.session) {
        toast.success(MESSAGES.SIGNIN_SUCCESS);
        setSession(data.session);
      }
    },
    onError: error => {
      toast.error(
        error instanceof AuthError
          ? error.message
          : ERROR_MESSAGES.INVALID_EMAIL_PASSWORD,
      );
    },
  });
};

/**
 * Sign in with Facebook (Effect version)
 *
 * @example
 * ```tsx
 * function FacebookSignInButton() {
 *   const signInWithFacebook = useSignInWithFacebookEffect()
 *
 *   const handleFacebookSignIn = () => {
 *     signInWithFacebook.mutate(undefined, {
 *       onSuccess: (user) => {
 *         console.log('Signed in with Facebook:', user)
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleFacebookSignIn}>Sign in with Facebook</Button>
 * }
 * ```
 */
export const useSignInWithFacebookEffect = () => {
  const setSession = useAuthStore(state => state.setSession);
  const toast = useToastAlert();

  return useMutation({
    mutationFn: () => Effect.runPromise(authServiceEffect.signInWithFacebook()),
    onSuccess: (data: any) => {
      if (data?.session) {
        toast.success(MESSAGES.SIGNIN_SUCCESS);
        setSession(data.session);
      }
    },
    onError: error => {
      toast.error(
        error instanceof AuthError
          ? error.message
          : ERROR_MESSAGES.INVALID_EMAIL_PASSWORD,
      );
    },
  });
};
