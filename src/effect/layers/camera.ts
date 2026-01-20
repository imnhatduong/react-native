/**
 * Camera Layer Implementation
 *
 * This layer wraps the existing CameraServiceEffect to enable dependency injection.
 * The original CameraServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { CameraService } from '../services'
import { CameraServiceEffect } from '@/features/camera/services/camera.effect'
import type { LaunchImageLibraryOptions } from '@/effect/types/common'

export const CameraServiceLive = Layer.effect(
  CameraService,
  Effect.gen(function* () {
    return {
      requestCameraPermission: () =>
        CameraServiceEffect.requestCameraPermission(),
      requestGalleryPermission: () =>
        CameraServiceEffect.requestGalleryPermission(),
      launchImageLibrary: (options: LaunchImageLibraryOptions) =>
        CameraServiceEffect.launchImageLibrary(options),
      compressImage: (imagePath: string) =>
        CameraServiceEffect.compressImage(imagePath),
      compressImageWithResilience: (imagePath: string) =>
        CameraServiceEffect.compressImageWithResilience(imagePath),
      validateImageSize: (imagePath: string) =>
        CameraServiceEffect.validateImageSize(imagePath),
      pickImageFromGallery: () =>
        CameraServiceEffect.pickImageFromGallery(),
    } as const
  }),
)
