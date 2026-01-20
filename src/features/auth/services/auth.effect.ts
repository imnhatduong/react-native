/**
 * Effect-based Auth Service
 *
 * This service uses Effect-TS for type-safe error handling, retry, timeout,
 * and includes tracing and metrics for observability.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

// Error types
import { AuthError } from '@/effect/errors/auth';

// Services
import { supabase } from '@/services/supabase/client';

// Types
import { SignInData, SignUpData } from '@/features/auth/types/auth';

// Constants
import { ROUTES } from '@/constants';

// Schedules
import { retrySchedule } from '@/effect/utils/schedule';

// Tracing and metrics
import { traceExecutionTime } from '@/effect/telemetry/tracing';
import { withMetrics, AppMetrics } from '@/effect/telemetry/metrics';
import { withDevTools } from '@/effect/providers/devtools';

WebBrowser.maybeCompleteAuthSession();

/**
 * AuthServiceEffect - Effect-based auth service with type-safe errors
 *
 * All methods return Effect<Success, AuthError, Requirements>
 */
export class AuthServiceEffect {
  /**
   * Sign up new user
   *
   * @returns Effect<User, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const user = yield* AuthServiceEffect.signUp({
   *     email: "user@example.com",
   *     password: "password123",
   *     fullName: "John Doe"
   *   })
   *   return user
   * })
   * ```
   */
  static signUp(data: SignUpData) {
    return withMetrics(
      'auth_sign_up',
      AppMetrics.authSignUpCount,
      AppMetrics.authSignUpFailed,
      traceExecutionTime(
        'Sign Up',
        Effect.tryPromise({
          try: async () => {
            const { data: authData, error } = await supabase.auth.signUp({
              email: data.email,
              password: data.password,
              options: {
                data: {
                  full_name: data.fullName ? data.fullName : undefined,
                },
              },
            });

            if (error) {
              // Map Supabase errors to AuthError
              if (error.message.includes('already registered')) {
                throw AuthError.emailAlreadyExists(data.email);
              }
              if (error.message.includes('weak')) {
                throw AuthError.weakPassword(error.message);
              }
              throw AuthError.signUpFailed(error.message, error);
            }

            return authData;
          },
          catch: error =>
            error instanceof AuthError
              ? error
              : AuthError.signUpFailed('Failed to sign up', error),
        }),
      ),
    );
  }

  /**
   * Sign in with email and password
   *
   * @returns Effect<User, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const user = yield* AuthServiceEffect.signIn({
   *     email: "user@example.com",
   *     password: "password123"
   *   })
   *   return user
   * })
   * ```
   */
  static signIn(data: SignInData) {
    return withMetrics(
      'auth_sign_in',
      AppMetrics.authSignInCount,
      AppMetrics.authSignInFailed,
      traceExecutionTime(
        'Sign In',
        Effect.tryPromise({
          try: async () => {
            const { data: authData, error } =
              await supabase.auth.signInWithPassword({
                email: data.email,
                password: data.password,
              });

            if (error) {
              if (error.message.includes('Invalid login credentials')) {
                throw AuthError.invalidCredentials();
              }
              if (error.message.includes('Email not confirmed')) {
                throw AuthError.emailNotConfirmed();
              }
              throw AuthError.signInFailed(error.message, error);
            }

            return authData;
          },
          catch: error =>
            error instanceof AuthError
              ? error
              : AuthError.signInFailed('Failed to sign in', error),
        }),
      ),
    );
  }

  /**
   * Sign in with retry (for temporary network issues)
   *
   * - Retries up to 3 times with exponential backoff
   * - Times out after 30 seconds
   *
   * @returns Effect<User, AuthError, never>
   */
  static signInWithResilience(data: SignInData) {
    return pipe(
      AuthServiceEffect.signIn(data),
      Effect.retry(retrySchedule),
      Effect.timeout('30 seconds'),
      Effect.catchAll((error) =>
        error._tag === 'TimeoutException'
          ? Effect.fail(AuthError.timeout('Sign in operation timed out'))
          : Effect.fail(error),
      ),
    );
  }

  /**
   * Parse OAuth callback URL and extract tokens
   */
  private static parseOAuthCallbackUrl(url: string): {
    access_token: string;
    refresh_token: string;
  } | null {
    try {
      // OAuth tokens are in the hash fragment (#), not query string
      const hashFragment = url.split('#')[1];
      if (!hashFragment) {
        return null;
      }

      const params = new URLSearchParams(hashFragment);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');

      if (!accessToken || !refreshToken) {
        return null;
      }

      return {
        access_token: accessToken,
        refresh_token: refreshToken,
      };
    } catch {
      return null;
    }
  }

  /**
   * Check if OAuth callback URL contains an error
   */
  private static getOAuthError(url: string): string | null {
    try {
      // Check both query string and hash for errors
      const queryString = url.split('?')[1]?.split('#')[0];
      const hashFragment = url.split('#')[1];

      const checkParams = (paramsString: string | undefined) => {
        if (!paramsString) return null;
        const params = new URLSearchParams(paramsString);
        const error = params.get('error');
        const errorDescription = params.get('error_description');
        return errorDescription || error;
      };

      return checkParams(queryString) || checkParams(hashFragment);
    } catch {
      return null;
    }
  }

  /**
   * Sign in with Google OAuth
   *
   * @returns Effect<User, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const user = yield* AuthServiceEffect.signInWithGoogle()
   *   return user
   * })
   * ```
   */
  static signInWithGoogle() {
    return withMetrics(
      'auth_oauth_google',
      AppMetrics.authSignInCount,
      AppMetrics.authSignInFailed,
      traceExecutionTime(
        'Sign In with Google',
        Effect.gen(function* () {
          const redirectUrl = yield* Effect.sync(() =>
            makeRedirectUri({
              scheme: 'movieticketbooking',
            }),
          );

          const { data, error } = yield* Effect.tryPromise({
            try: () =>
              supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                  redirectTo: redirectUrl,
                  skipBrowserRedirect: true,
                },
              }),
            catch: error => AuthError.oauthFailed('Google', error),
          });

          if (error) {
            return yield* Effect.fail(AuthError.oauthFailed('Google', error));
          }

          const result = yield* Effect.tryPromise({
            try: () => WebBrowser.openAuthSessionAsync(data.url, redirectUrl),
            catch: error => AuthError.oauthFailed('Google', error),
          });

          if (result.type === 'success') {
            const { url } = result;

            // Check for errors in callback URL
            const oauthError = AuthServiceEffect.getOAuthError(url);
            if (oauthError) {
              return yield* Effect.fail(AuthError.oauthCallbackError(oauthError));
            }

            // Parse tokens from URL
            const tokens = AuthServiceEffect.parseOAuthCallbackUrl(url);
            if (!tokens) {
              return yield* Effect.fail(
                AuthError.oauthParseError('Failed to parse authentication tokens'),
              );
            }

            // Set session with the tokens
            const { data: sessionData, error: sessionError } =
              yield* Effect.tryPromise({
                try: () =>
                  supabase.auth.setSession({
                    access_token: tokens.access_token,
                    refresh_token: tokens.refresh_token,
                  }),
                catch: error => AuthError.oauthFailed('Google', error),
              });

            if (sessionError) {
              return yield* Effect.fail(
                AuthError.oauthFailed('Google', sessionError),
              );
            }

            return sessionData;
          } else if (result.type === 'cancel') {
            return yield* Effect.fail(AuthError.oauthCancelled('Google'));
          } else {
            return yield* Effect.fail(AuthError.oauthFailed('Google'));
          }
        }),
      ),
    );
  }

  /**
   * Sign in with Facebook OAuth
   *
   * @returns Effect<User, AuthError, never>
   */
  static signInWithFacebook() {
    return withMetrics(
      'auth_oauth_facebook',
      AppMetrics.authSignInCount,
      AppMetrics.authSignInFailed,
      traceExecutionTime(
        'Sign In with Facebook',
        Effect.gen(function* () {
          const redirectUrl = yield* Effect.sync(() =>
            makeRedirectUri({
              scheme: 'movieticketbooking',
            }),
          );

          const { data, error } = yield* Effect.tryPromise({
            try: () =>
              supabase.auth.signInWithOAuth({
                provider: 'facebook',
                options: {
                  redirectTo: redirectUrl,
                  skipBrowserRedirect: true,
                },
              }),
            catch: error => AuthError.oauthFailed('Facebook', error),
          });

          if (error) {
            return yield* Effect.fail(AuthError.oauthFailed('Facebook', error));
          }

          const result = yield* Effect.tryPromise({
            try: () => WebBrowser.openAuthSessionAsync(data.url, redirectUrl),
            catch: error => AuthError.oauthFailed('Facebook', error),
          });

          if (result.type === 'success') {
            const { url } = result;

            // Check for errors in callback URL
            const oauthError = AuthServiceEffect.getOAuthError(url);
            if (oauthError) {
              return yield* Effect.fail(AuthError.oauthCallbackError(oauthError));
            }

            // Parse tokens from URL
            const tokens = AuthServiceEffect.parseOAuthCallbackUrl(url);
            if (!tokens) {
              return yield* Effect.fail(
                AuthError.oauthParseError('Failed to parse authentication tokens'),
              );
            }

            // Set session with the tokens
            const { data: sessionData, error: sessionError } =
              yield* Effect.tryPromise({
                try: () =>
                  supabase.auth.setSession({
                    access_token: tokens.access_token,
                    refresh_token: tokens.refresh_token,
                  }),
                catch: error => AuthError.oauthFailed('Facebook', error),
              });

            if (sessionError) {
              return yield* Effect.fail(
                AuthError.oauthFailed('Facebook', sessionError),
              );
            }

            return sessionData;
          } else if (result.type === 'cancel') {
            return yield* Effect.fail(AuthError.oauthCancelled('Facebook'));
          } else {
            return yield* Effect.fail(AuthError.oauthFailed('Facebook'));
          }
        }),
      ),
    );
  }

  /**
   * Sign out
   *
   * @returns Effect<void, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   yield* AuthServiceEffect.signOut()
   * })
   * ```
   */
  static signOut() {
    return withMetrics(
      'auth_sign_out',
      AppMetrics.authSignOutCount,
      AppMetrics.authSignOutCount, // Use same counter for simplicity
      traceExecutionTime(
        'Sign Out',
        Effect.tryPromise({
          try: async () => {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
          },
          catch: error => AuthError.signOutFailed('Failed to sign out', error),
        }),
      ),
    );
  }

  /**
   * Get current session
   *
   * @returns Effect<Session | null, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const session = yield* AuthServiceEffect.getSession()
   *   return session
   * })
   * ```
   */
  static getSession() {
    return Effect.tryPromise({
      try: async () => {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();
        if (error) throw error;
        return session;
      },
      catch: error =>
        AuthError.sessionNotFound(
          error instanceof Error ? error.message : undefined,
        ),
    });
  }

  /**
   * Refresh session
   *
   * @returns Effect<Session, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const session = yield* AuthServiceEffect.refreshSession()
   *   return session
   * })
   * ```
   */
  static refreshSession() {
    return Effect.tryPromise({
      try: async () => {
        const {
          data: { session },
          error,
        } = await supabase.auth.refreshSession();
        if (error) throw error;
        return session;
      },
      catch: error =>
        AuthError.refreshSessionFailed(
          error instanceof Error ? error.message : undefined,
          error,
        ),
    });
  }

  /**
   * Reset password
   *
   * @returns Effect<void, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   yield* AuthServiceEffect.resetPassword("user@example.com")
   * })
   * ```
   */
  static resetPassword(email: string) {
    return Effect.gen(function* () {
      const redirectUrl = yield* Effect.sync(() =>
        makeRedirectUri({
          scheme: 'movieticketbooking',
          path: ROUTES.RESET_PASSWORD as string,
        }),
      );

      yield* Effect.tryPromise({
        try: () =>
          supabase.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl,
          }),
        catch: error =>
          AuthError.resetPasswordFailed(
            error instanceof Error ? error.message : undefined,
            error,
          ),
      });
    });
  }

  /**
   * Update password
   *
   * @returns Effect<void, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   yield* AuthServiceEffect.updatePassword("newPassword123")
   * })
   * ```
   */
  static updatePassword(newPassword: string) {
    return Effect.tryPromise({
      try: async () => {
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (error) throw error;
      },
      catch: error =>
        AuthError.updatePasswordFailed(
          error instanceof Error ? error.message : undefined,
          error,
        ),
    });
  }

  /**
   * Verify current password
   *
   * This is useful for password change flows that require current password verification
   *
   * @returns Effect<boolean, AuthError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const isValid = yield* AuthServiceEffect.verifyCurrentPassword(
   *     "user@example.com",
   *     "currentPassword"
   *   )
   *   return isValid
   * })
   * ```
   */
  static verifyCurrentPassword(email: string, password: string) {
    return Effect.tryPromise({
      try: async () => {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          throw AuthError.currentPasswordIncorrect();
        }

        return true;
      },
      catch: error =>
        error instanceof AuthError ? error : AuthError.unknownError(error),
    });
  }

  static changePassword(
    email: string | undefined,
    currentPassword: string,
    newPassword: string,
  ) {
    if (!email) {
      return Effect.fail(AuthError.invalidEmail('No authenticated user found'));
    }

    return Effect.gen(function* () {
      yield* authServiceEffect.verifyCurrentPassword(email, currentPassword);
      yield* authServiceEffect.updatePassword(newPassword);
    });
  }

  /**
   * Subscribe to auth state changes
   *
   * Note: This returns a subscription, not an Effect
   *
   * @example
   * ```ts
   * const subscription = AuthServiceEffect.onAuthStateChange((event, session) => {
   *   console.log('Auth event:', event, session)
   * })
   *
   * // Later: subscription.data.unsubscribe()
   * ```
   */
  static onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange((event, session) => {
      // Log with Effect for debugging
      Effect.runPromise(
        Effect.log('Auth state changed', { event, hasSession: !!session }),
      );
      callback(event, session);
    });
  }
}

/**
 * Export singleton instance
 */
export const authServiceEffect = AuthServiceEffect;
