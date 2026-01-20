/**
 * Profile Layer Implementation
 *
 * This layer wraps the existing ProfileServiceEffect to enable dependency injection.
 * The original ProfileServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { ProfileService } from '../services'
import { ProfileServiceEffect } from '@/features/setting/services/profile.effect'
import type { UpdateProfileData } from '@/features/auth/types/auth'

export const ProfileServiceLive = Layer.effect(
  ProfileService,
  Effect.gen(function* () {
    return {
      getProfile: (userId: string) => ProfileServiceEffect.getProfile(userId),
      getProfileWithResilience: (userId: string) =>
        ProfileServiceEffect.getProfileWithResilience(userId),
      updateProfile: (userId: string, data: UpdateProfileData) =>
        ProfileServiceEffect.updateProfile(userId, data),
      updateProfileWithResilience: (userId: string, data: UpdateProfileData) =>
        ProfileServiceEffect.updateProfileWithResilience(userId, data),
      uploadAvatar: (userId: string, file: { uri: string; type?: string; name?: string; oldAvatarUrl?: string }) =>
        ProfileServiceEffect.uploadAvatar(userId, file),
      uploadAvatarWithResilience: (userId: string, file: { uri: string; type?: string; name?: string; oldAvatarUrl?: string }) =>
        ProfileServiceEffect.uploadAvatarWithResilience(userId, file),
      deleteAvatar: (avatarUrl: string) =>
        ProfileServiceEffect.deleteAvatar(avatarUrl),
    } as const
  }),
)
