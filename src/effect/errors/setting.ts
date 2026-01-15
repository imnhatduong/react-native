/**
 * Settings Error - Tagged Error for Settings Operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Settings errors that can occur during settings operations
 */
export class SettingError extends Data.TaggedError('SettingError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  // Profile Management Errors
  static profileUpdateFailed(
    message = 'Failed to update profile',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static profileLoadFailed(
    message = 'Failed to load profile',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static profileNotFound(message = 'Profile not found') {
    return new SettingError({ message });
  }

  static invalidProfileData(message = 'Invalid profile data') {
    return new SettingError({ message });
  }

  static profileConflict(message = 'Profile update conflict') {
    return new SettingError({ message });
  }

  // Password Change Errors
  static passwordUpdateFailed(
    message = 'Failed to update password',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static passwordPolicyViolation(
    message = 'Password does not meet security requirements',
  ) {
    return new SettingError({ message });
  }

  static passwordMismatch(message = 'Current password is incorrect') {
    return new SettingError({ message });
  }

  static passwordTooSimilar(
    message = 'New password is too similar to current password',
  ) {
    return new SettingError({ message });
  }

  static passwordRecentlyUsed(message = 'This password was recently used') {
    return new SettingError({ message });
  }

  // Avatar Upload Errors
  static avatarUploadFailed(
    message = 'Failed to upload avatar',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static avatarDeleteFailed(
    message = 'Failed to delete avatar',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static avatarTooLarge(maxSize?: number) {
    return new SettingError({
      message: maxSize
        ? `Avatar size exceeds limit of ${maxSize}MB`
        : 'Avatar size exceeds maximum limit',
    });
  }

  static avatarInvalidType(message = 'Invalid avatar image type') {
    return new SettingError({ message });
  }

  static avatarUploadTimeout(message = 'Avatar upload timed out') {
    return new SettingError({ message });
  }

  // Settings Management Errors
  static settingsSaveFailed(
    message = 'Failed to save settings',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static settingsLoadFailed(
    message = 'Failed to load settings',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static invalidSettingValue(message = 'Invalid setting value') {
    return new SettingError({ message });
  }

  static settingAccessDenied(message = 'Access denied to this setting') {
    return new SettingError({ message });
  }

  static settingsSyncFailed(
    message = 'Failed to sync settings',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  // Network Errors
  static networkError(
    message = 'Network error while updating settings',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static serverError(
    message = 'Server error while updating settings',
    cause?: unknown,
  ) {
    return new SettingError({ message, cause });
  }

  static timeout(message = 'Settings operation timed out') {
    return new SettingError({ message });
  }
}
