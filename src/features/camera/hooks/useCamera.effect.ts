/**
 * Effect-based Camera Hooks
 *
 * These hooks provide client-side camera operations with Effect-TS error handling.
 *
 * Note: This is purely client-side - permissions, image picking, and compression.
 * For uploading to server, use the Profile service hooks instead.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect } from "effect";

// Services
import { cameraServiceEffect } from "@/features/camera/services/camera.effect";

// React Query
import { useMutation } from "@tanstack/react-query";

/**
 * Pick image from gallery
 *
 * Client-side operation that:
 * - Requests gallery permission
 * - Opens image picker
 * - Returns local URI
 *
 * @example
 * ```tsx
 * function GalleryPicker() {
 *   const pickImage = usePickImageFromGallery()
 *
 *   const handlePick = () => {
 *     pickImage.mutate(undefined, {
 *       onSuccess: (uri) => {
 *         Effect.runPromise(Effect.log('Image picked', { uri }))
 *         // uri is a local file path, not uploaded yet
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handlePick}>Pick Image</Button>
 * }
 * ```
 */
export const usePickImageFromGallery = () => {
  return useMutation({
    mutationFn: () =>
      Effect.runPromise(cameraServiceEffect.pickImageFromGallery()),
  });
};

/**
 * Compress image
 *
 * Client-side operation that compresses images locally.
 * Use this before uploading to reduce file size.
 *
 * @example
 * ```tsx
 * function ImageCompressor({ uri }: { uri: string }) {
 *   const compressImage = useCompressImage()
 *
 *   const handleCompress = () => {
 *     compressImage.mutate(
 *       { uri, maxSize: 800, quality: 0.7 },
 *       {
 *         onSuccess: (compressedUri) => {
 *           Effect.runPromise(Effect.log('Image compressed', { compressedUri }))
 *           // Now you can upload compressedUri to server
 *         }
 *       }
 *     )
 *   }
 *
 *   return <Button onPress={handleCompress}>Compress</Button>
 * }
 * ```
 */
export const useCompressImage = () => {
  return useMutation({
    mutationFn: ({
      uri,
      maxSize = 800,
      quality = 0.7,
    }: {
      uri: string;
      maxSize?: number;
      quality?: number;
    }) =>
      Effect.runPromise(
        cameraServiceEffect.compressImageWithResilience(uri, maxSize, quality),
      ),
  });
};

/**
 * Request camera permission
 *
 * Client-side permission request for camera access.
 *
 * @example
 * ```tsx
 * function PermissionRequester() {
 *   const requestPermission = useRequestCameraPermission()
 *
 *   const handleRequest = () => {
 *     requestPermission.mutate(undefined, {
 *       onSuccess: (granted) => {
 *         if (granted) {
 *           Effect.runPromise(Effect.log('Permission granted'))
 *         } else {
 *           Effect.runPromise(Effect.log('Permission denied'))
 *         }
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleRequest}>Request Permission</Button>
 * }
 * ```
 */
export const useRequestCameraPermission = () => {
  return useMutation({
    mutationFn: () =>
      Effect.runPromise(cameraServiceEffect.requestCameraPermissionWithRetry()),
  });
};

/**
 * Request gallery permission
 *
 * Client-side permission request for gallery access.
 *
 * @example
 * ```tsx
 * function GalleryPermissionRequester() {
 *   const requestPermission = useRequestGalleryPermission()
 *
 *   const handleRequest = () => {
 *     requestPermission.mutate(undefined, {
 *       onSuccess: (granted) => {
 *         if (granted) {
 *           Effect.runPromise(Effect.log('Gallery permission granted'))
 *         }
 *       }
 *     })
 *   }
 *
 *   return <Button onPress={handleRequest}>Request Permission</Button>
 * }
 * ```
 */
export const useRequestGalleryPermission = () => {
  return useMutation({
    mutationFn: () =>
      Effect.runPromise(cameraServiceEffect.requestGalleryPermission()),
  });
};
