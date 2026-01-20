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

// Stores

// Types
import { SignUpData } from '@/features/auth/types/auth';

// Constants
import { ERROR_MESSAGES, MESSAGES, ToastType } from '@/constants';

// Hooks
import { useToastAlert } from '@/hooks/useToast';

// Runtime
import { runEffectWithLayer } from '@/effect/providers/runtime';

// Metrics
import { AppMetrics } from '@/effect/telemetry/metrics';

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
 *         Effect.runPromise(Effect.log('User signed up', { user }))
 *       },
 *       onError: (error) => {
 *         Effect.runPromise(Effect.logError('Sign up failed', { error }))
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
    mutationFn: (data: SignUpData) => {
      const program = Effect.gen(function* () {
        const authService = yield* AuthService;
        return yield* authService.signUp(data);
      });

      return runEffectWithLayer(
        program,
        AppLayer,
        'auth_sign_up',
        AppMetrics.authSignUpCount,
        AppMetrics.authSignUpFailed,
      );
    },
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
