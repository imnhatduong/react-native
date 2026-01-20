/**
 * Effect-based Auth Hooks
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

// Effect & DI
import { Effect } from 'effect';
import { AuthService, AppLayer } from '@/effect/layers';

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

// Runtime
import { runEffectWithLayer } from '@/effect/providers/runtime';

// Metrics
import { AppMetrics } from '@/effect/telemetry/metrics';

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
 *         Effect.runPromise(Effect.log('User signed in', { user }))
 *       },
 *       onError: (error) => {
 *         Effect.runPromise(Effect.logError('Sign in failed', { error }))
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
    mutationFn: (data: SignInData) => {
      const program = Effect.gen(function* () {
        const authService = yield* AuthService;
        return yield* authService.signInWithResilience(data);
      });

      return runEffectWithLayer(
        program,
        AppLayer,
        'auth_sign_in',
        AppMetrics.authSignInCount,
        AppMetrics.authSignInFailed,
      );
    },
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
 *         Effect.runPromise(Effect.log('Signed in with Google', { user }))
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
    mutationFn: () => {
      const program = Effect.gen(function* () {
        const authService = yield* AuthService;
        return yield* authService.signInWithGoogle();
      });

      return runEffectWithLayer(
        program,
        AppLayer,
        'auth_oauth_google',
        AppMetrics.authSignInCount,
        AppMetrics.authSignInFailed,
      );
    },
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
 *         Effect.runPromise(Effect.log('Signed in with Facebook', { user }))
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
    mutationFn: () => {
      const program = Effect.gen(function* () {
        const authService = yield* AuthService;
        return yield* authService.signInWithFacebook();
      });

      return runEffectWithLayer(
        program,
        AppLayer,
        'auth_oauth_facebook',
        AppMetrics.authSignInCount,
        AppMetrics.authSignInFailed,
      );
    },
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
