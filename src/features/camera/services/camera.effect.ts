/**
 * Effect-based Camera Service
 *
 * This service uses Effect-TS for type-safe error handling, retry, timeout, caching, and concurrency.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe, Schedule } from "effect";
import * as FileSystem from "expo-file-system/legacy";
import { CameraType } from "expo-camera";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";

// Error types
import { CameraError } from "@/effect/errors/camera";

// Schedules
import { cappedExponentialSchedule } from "@/effect/utils/schedule";

/**
 * CameraServiceEffect - Effect-based camera service with type-safe errors
 *
 * All methods return Effect<Success, CameraError, Requirements>
 */
export class CameraServiceEffect {
  /**
   * Request camera permission
   *
   * @returns Effect<boolean, CameraError, never>
   * @returns true if permission granted, false if denied
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const granted = yield* CameraServiceEffect.requestCameraPermission()
   *   if (granted) {
   *     // Camera permission granted
   *   }
   * })
   * ```
   */
  static requestCameraPermission(): Effect.Effect<boolean, CameraError> {
    return Effect.gen(function* () {
      const result = yield* Effect.tryPromise({
        try: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          return status === "granted";
        },
        catch: (error) =>
          CameraError.permissionDenied(
            "Failed to request camera permission",
            error,
          ),
      });

      return result;
    });
  }

  /**
   * Request gallery permission
   *
   * @returns Effect<boolean, CameraError, never>
   * @returns true if permission granted, false if denied
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const granted = yield* CameraServiceEffect.requestGalleryPermission()
   *   if (granted) {
   *     // Gallery permission granted
   *   }
   * })
   * ```
   */
  static requestGalleryPermission(): Effect.Effect<boolean, CameraError> {
    return Effect.gen(function* () {
      const result = yield* Effect.tryPromise({
        try: async () => {
          const { status } =
            await ImagePicker.requestMediaLibraryPermissionsAsync();
          return status === "granted";
        },
        catch: (error) =>
          CameraError.galleryPermissionDenied(
            "Failed to request gallery permission",
            error,
          ),
      });

      return result;
    });
  }

  /**
   * Request camera permission with retry
   *
   * - Retries up to 2 times (user might have accidentally denied)
   * - Uses capped exponential backoff (max 5 seconds)
   *
   * @returns Effect<boolean, CameraError, never>
   */
  static requestCameraPermissionWithRetry(): Effect.Effect<
    boolean,
    CameraError
  > {
    return pipe(
      CameraServiceEffect.requestCameraPermission(),
      Effect.retry(cappedExponentialSchedule),
      Effect.timeout("10 seconds"),
    ) as Effect.Effect<boolean, CameraError>;
  }

  /**
   * Launch image library
   *
   * @param options - Image picker options
   * @returns Effect<string, CameraError, never>
   * @returns URI of selected image
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   // First check permission
   *   const granted = yield* CameraServiceEffect.requestGalleryPermission()
   *   if (!granted) {
   *     return yield* Effect.fail(CameraError.galleryPermissionDenied())
   *   }
   *
   *   // Launch gallery
   *   const uri = yield* CameraServiceEffect.launchImageLibrary({
   *     allowsEditing: true,
   *     aspect: [1, 1],
   *     quality: 1
   *   })
   *   return uri
   * })
   * ```
   */
  static launchImageLibrary(
    options: {
      allowsEditing?: boolean;
      aspect?: [number, number];
      quality?: number;
    } = {},
  ): Effect.Effect<string, CameraError> {
    return Effect.gen(function* () {
      const result = yield* Effect.tryPromise({
        try: () =>
          ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: options.allowsEditing ?? true,
            aspect: options.aspect ?? [1, 1],
            quality: options.quality ?? 1,
          }),
        catch: (error) =>
          CameraError.galleryAccessFailed(
            "Failed to launch image library",
            error,
          ),
      });

      // User cancelled
      if (result.canceled) {
        return yield* Effect.fail(
          CameraError.galleryAccessFailed("User cancelled image selection"),
        );
      }

      // No assets returned
      if (!result.assets || result.assets.length === 0) {
        return yield* Effect.fail(
          CameraError.galleryAccessFailed("No image selected"),
        );
      }

      const uri = result.assets[0].uri;
      return uri;
    });
  }

  /**
   * Compress image
   *
   * @param uri - URI of image to compress
   * @param maxSize - Maximum width/height (default: 800)
   * @param quality - Compression quality (0-1, default: 0.7)
   * @returns Effect<string, CameraError, never>
   * @returns URI of compressed image
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const compressedUri = yield* CameraServiceEffect.compressImage(
   *     originalUri,
   *     800,
   *     0.7
   *   )
   *   return compressedUri
   * })
   * ```
   */
  static compressImage(
    uri: string,
    maxSize: number = 800,
    quality: number = 0.7,
  ): Effect.Effect<string, CameraError> {
    return Effect.gen(function* () {
      const compressed = yield* Effect.tryPromise({
        try: async () => {
          const context = ImageManipulator.manipulate(uri);
          context.resize({ width: maxSize });
          const renderedImage = await context.renderAsync();
          const result = await renderedImage.saveAsync({
            compress: quality,
            format: SaveFormat.JPEG,
          });
          return result.uri;
        },
        catch: (error) =>
          CameraError.imageCompressionFailed(
            `Failed to compress image: ${uri}`,
            error,
          ),
      });

      return compressed;
    });
  }

  /**
   * Compress image with timeout and retry
   *
   * - Times out after 30 seconds (compression can be slow)
   * - Retries once on failure
   *
   * @returns Effect<string, CameraError, never>
   */
  static compressImageWithResilience(
    uri: string,
    maxSize: number = 800,
    quality: number = 0.7,
  ): Effect.Effect<string, CameraError> {
    return pipe(
      CameraServiceEffect.compressImage(uri, maxSize, quality),
      Effect.retry(Schedule.once),
      Effect.timeout("30 seconds"),
    ) as Effect.Effect<string, CameraError>;
  }

  /**
   * Validate image size
   *
   * @param uri - URI of image to validate
   * @param maxSizeMB - Maximum size in MB (default: 5)
   * @returns Effect<void, CameraError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   yield* CameraServiceEffect.validateImageSize(uri, 5)
   *   // Image size is valid
   * })
   * ```
   */
  static validateImageSize(
    uri: string,
    maxSizeMB: number = 5,
  ): Effect.Effect<void, CameraError> {
    return Effect.gen(function* () {
      const fileInfo = yield* Effect.tryPromise({
        try: () => FileSystem.getInfoAsync(uri),
        catch: (error) =>
          CameraError.imageInvalidFormat(
            `Failed to read file info: ${uri}`,
            error,
          ),
      });

      if (!fileInfo.exists) {
        return yield* Effect.fail(
          CameraError.imageInvalidFormat(`File does not exist: ${uri}`),
        );
      }

      if (fileInfo.size && fileInfo.size > maxSizeMB * 1024 * 1024) {
        return yield* Effect.fail(CameraError.imageTooLarge(maxSizeMB));
      }
    });
  }

  /**
   * Pick image from gallery with permission handling
   *
   * Convenience method that combines permission request and image picking
   *
   * @returns Effect<string, CameraError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const uri = yield* CameraServiceEffect.pickImageFromGallery()
   *   return uri
   * })
   * ```
   */
  static pickImageFromGallery(): Effect.Effect<string, CameraError> {
    return Effect.gen(function* () {
      // Request permission
      const granted = yield* CameraServiceEffect.requestGalleryPermission();
      if (!granted) {
        return yield* Effect.fail(CameraError.galleryPermissionDenied());
      }

      // Launch gallery
      const uri = yield* CameraServiceEffect.launchImageLibrary();

      return uri;
    });
  }
}

/**
 * Export singleton instance (optional, you can also use static methods)
 */
export const cameraServiceEffect = CameraServiceEffect;
