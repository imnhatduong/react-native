/**
 * Notification Error - Tagged Error for Notification Operations
 *
 * This file provides Effect-TS tagged errors for notification-related operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Notification errors that can occur during notification operations
 */
export class NotificationError extends Data.TaggedError('NotificationError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  /**
   * Error when push token registration fails
   */
  static registrationFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to register for push notifications',
      cause,
    });
  }

  /**
   * Error when push token save fails
   */
  static tokenSaveFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to save push token',
      cause,
    });
  }

  /**
   * Error when notification scheduling fails
   */
  static schedulingFailed(message: string, cause?: unknown) {
    return new NotificationError({
      message: `Failed to schedule notification: ${message}`,
      cause,
    });
  }

  /**
   * Error when notification sending fails
   */
  static sendFailed(message: string, cause?: unknown) {
    return new NotificationError({
      message: `Failed to send notification: ${message}`,
      cause,
    });
  }

  /**
   * Error when notification cancellation fails
   */
  static cancellationFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to cancel notification',
      cause,
    });
  }

  /**
   * Error when permission is denied
   */
  static permissionDenied() {
    return new NotificationError({
      message: 'Notification permission denied',
    });
  }

  /**
   * Error when notification token is invalid
   */
  static invalidToken() {
    return new NotificationError({
      message: 'Invalid push notification token',
    });
  }

  /**
   * Error for network issues
   */
  static networkError(cause: unknown) {
    return new NotificationError({
      message: 'Network error while sending notification',
      cause,
    });
  }

  /**
   * Error for timeout
   */
  static timeout(message = 'Notification operation timed out') {
    return new NotificationError({ message });
  }

  /**
   * Error when device is not supported
   */
  static deviceNotSupported() {
    return new NotificationError({
      message: 'Push notifications not supported on this device',
    });
  }

  /**
   * Error when getting user tokens fails
   */
  static getUserTokensFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to get user push tokens',
      cause,
    });
  }

  /**
   * Error when deactivating token fails
   */
  static deactivationFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to deactivate push token',
      cause,
    });
  }

  /**
   * Error when deleting token fails
   */
  static deletionFailed(cause?: unknown) {
    return new NotificationError({
      message: 'Failed to delete push token',
      cause,
    });
  }
}
