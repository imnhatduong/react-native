/**
 * Camera Error - Tagged Error for Camera Operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Camera errors that can occur during camera operations
 */
export class CameraError extends Data.TaggedError('CameraError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  // Permission Errors
  static permissionDenied(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Camera access denied',
      cause,
    });
  }

  static permissionNeverAsked(
    message?: string,
    cause?: unknown,
  ) {
    return new CameraError({
      message: message ?? 'Camera permission was never requested',
      cause,
    });
  }

  static permissionRestricted(
    message?: string,
    cause?: unknown,
  ) {
    return new CameraError({
      message: message ?? 'Camera access is restricted by device settings',
      cause,
    });
  }

  // Camera Operation Errors
  static notAvailable(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Camera is not available on this device',
      cause,
    });
  }

  static accessFailed(cause?: unknown) {
    return new CameraError({
      message: 'Failed to access camera',
      cause,
    });
  }

  static startFailed(cause?: unknown) {
    return new CameraError({
      message: 'Failed to start camera',
      cause,
    });
  }

  static takePictureFailed(cause?: unknown) {
    return new CameraError({
      message: 'Failed to take picture',
      cause,
    });
  }

  // Gallery Errors
  static galleryPermissionDenied(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Gallery access denied',
      cause,
    });
  }

  static galleryNotAvailable(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Gallery is not available',
      cause,
    });
  }

  static galleryAccessFailed(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Failed to access gallery',
      cause,
    });
  }

  // Image Processing Errors
  static imageCompressionFailed(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Failed to compress image',
      cause,
    });
  }

  static imageTooLarge(maxSize?: number) {
    return new CameraError({
      message: maxSize
        ? `Image size exceeds maximum limit of ${maxSize}MB`
        : 'Image size exceeds maximum limit',
    });
  }

  static imageTooSmall(minSize?: number) {
    return new CameraError({
      message: minSize
        ? `Image size is below minimum requirement of ${minSize}MB`
        : 'Image size is below minimum requirement',
    });
  }

  static imageInvalidFormat(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Invalid image file format',
      cause,
    });
  }

  static imageUploadFailed(cause?: unknown) {
    return new CameraError({
      message: 'Failed to upload image',
      cause,
    });
  }

  // Avatar Errors
  static avatarUploadFailed(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Failed to upload avatar',
      cause,
    });
  }

  static avatarSizeExceeded(maxSize?: number) {
    return new CameraError({
      message: maxSize
        ? `Avatar size exceeds limit of ${maxSize}MB`
        : 'Avatar size exceeds maximum limit',
    });
  }

  static avatarInvalidFormat(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Invalid avatar image format',
      cause,
    });
  }

  static avatarStorageError(message?: string, cause?: unknown) {
    return new CameraError({
      message: message ?? 'Avatar storage error',
      cause,
    });
  }
}
