/**
 * Auth Error - Tagged Error for Authentication Operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Authentication errors that can occur during auth operations
 */
export class AuthError extends Data.TaggedError('AuthError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  // Sign Up Errors
  static signUpFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to sign up',
      cause,
    });
  }

  static emailAlreadyExists(email?: string) {
    return new AuthError({
      message: email
        ? `Email ${email} is already registered`
        : 'Email is already registered',
    });
  }

  static weakPassword(message?: string) {
    return new AuthError({
      message: message ?? 'Password is too weak',
    });
  }

  static invalidEmail(message?: string) {
    return new AuthError({
      message: message ?? 'Invalid email format',
    });
  }

  // Sign In Errors
  static signInFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to sign in',
      cause,
    });
  }

  static invalidCredentials(message?: string) {
    return new AuthError({
      message: message ?? 'Invalid email or password',
    });
  }

  static emailNotConfirmed(message?: string) {
    return new AuthError({
      message: message ?? 'Email has not been confirmed',
    });
  }

  // Sign Out Errors
  static signOutFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to sign out',
      cause,
    });
  }

  // Session Errors
  static sessionNotFound(message?: string) {
    return new AuthError({
      message: message ?? 'No active session found',
    });
  }

  static sessionExpired(message?: string) {
    return new AuthError({
      message: message ?? 'Session has expired',
    });
  }

  static refreshSessionFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to refresh session',
      cause,
    });
  }

  // Password Reset Errors
  static resetPasswordFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to send password reset email',
      cause,
    });
  }

  static updatePasswordFailed(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to update password',
      cause,
    });
  }

  static currentPasswordIncorrect(message?: string) {
    return new AuthError({
      message: message ?? 'Current password is incorrect',
    });
  }

  // OAuth Errors
  static oauthFailed(provider?: string, cause?: unknown) {
    return new AuthError({
      message: provider
        ? `OAuth authentication with ${provider} failed`
        : 'OAuth authentication failed',
      cause,
    });
  }

  static oauthCancelled(provider?: string) {
    return new AuthError({
      message: provider
        ? `${provider} authentication was cancelled`
        : 'OAuth authentication was cancelled',
    });
  }

  static oauthParseError(message?: string, cause?: unknown) {
    return new AuthError({
      message: message ?? 'Failed to parse OAuth tokens',
      cause,
    });
  }

  static oauthCallbackError(message?: string) {
    return new AuthError({
      message: message ?? 'OAuth callback error',
    });
  }

  // Network Errors
  static networkError(cause?: unknown) {
    return new AuthError({
      message: 'Network error occurred',
      cause,
    });
  }

  static timeout(message?: string) {
    return new AuthError({
      message: message ?? 'Request timed out',
    });
  }

  // General Errors
  static unknownError(cause?: unknown) {
    return new AuthError({
      message: 'An unknown error occurred',
      cause,
    });
  }

  // Legacy method aliases for backward compatibility
  static registrationFailed(message: string, cause?: unknown) {
    return AuthError.signUpFailed(message, cause);
  }

  static passwordResetError(message: string, cause?: unknown) {
    return AuthError.resetPasswordFailed(message, cause);
  }

  static oauthError(_message: string, cause?: unknown) {
    return AuthError.oauthFailed(undefined, cause);
  }
}
