/**
 * Effect-based Profile Hooks
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { queryKeys } from '@/constants';
import { Effect } from 'effect';

// Services
import { profileServiceEffect } from '@/features/setting/services/profile.effect';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Types
import { UpdateProfileData, UserProfile } from '@/features/auth/types/auth';

// React Query
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

/**
 * Get user profile (Effect version)
 *
 * @example
 * ```tsx
 * function ProfileScreen() {
 *   const { data, error, isLoading } = useProfileEffect()
 *
 *   if (isLoading) return <Loading />
 *   if (error) return <Error message={error.message} />
 *
 *   return <Profile data={data} />
 * }
 * ```
 */
export const useProfileEffect = () => {
  const user = useAuthStore(state => state.user);

  return useQuery({
    queryKey: queryKeys.profile.detail(user!.id),
    queryFn: () =>
      Effect.runPromise(
        profileServiceEffect.getProfileWithResilience(user!.id),
      ),
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * Update user profile (Effect version)
 *
 * @example
 * ```tsx
 * function UpdateProfileForm() {
 *   const updateProfile = useUpdateProfileEffect()
 *
 *   const handleSubmit = (data: UpdateProfileData) => {
 *     updateProfile.mutate(data)
 *   }
 *
 *   return <Form onSubmit={handleSubmit} />
 * }
 * ```
 */
export const useUpdateProfileEffect = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);

  return useMutation({
    mutationFn: (data: UpdateProfileData) =>
      Effect.runPromise(
        profileServiceEffect.updateProfileWithResilience(user!.id, data),
      ),

    onMutate: async newProfile => {
      // Cancel pending queries
      await queryClient.cancelQueries({
        queryKey: queryKeys.profile.detail(user!.id),
      });

      // Snapshot previous value
      const previousProfile = queryClient.getQueryData<UserProfile>(
        queryKeys.profile.detail(user!.id),
      );

      // Optimistically update
      queryClient.setQueryData<UserProfile>(
        queryKeys.profile.detail(user!.id),
        old =>
          old
            ? {
                ...old,
                ...newProfile,
              }
            : old,
      );

      // Return context with previous value
      return { previousProfile };
    },

    onError: (error, _vars, ctx) => {
      // Rollback on error
      if (ctx?.previousProfile) {
        queryClient.setQueryData(
          queryKeys.profile.detail(user!.id),
          ctx.previousProfile,
        );
      }

      // Log error with Effect
      Effect.runPromise(
        Effect.logError('Failed to update profile', { error }),
      );
    },

    onSuccess: data => {
      // Update cache with server response
      queryClient.setQueryData<UserProfile>(
        queryKeys.profile.detail(user!.id),
        data,
      );
    },

    onSettled: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.detail(user!.id),
      });
    },
  });
};

/**
 * Upload avatar (Effect version)
 *
 * @example
 * ```tsx
 * function AvatarUpload() {
 *   const uploadAvatar = useUploadAvatarEffect()
 *   const user = useAuthStore(state => state.user)
 *
 *   const handleUpload = (file: File) => {
 *     uploadAvatar.mutate({
 *       userId: user.id,
 *       file
 *     })
 *   }
 *
 *   return <FileUpload onUpload={handleUpload} />
 * }
 * ```
 */
export const useUploadAvatarEffect = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      file,
    }: {
      userId: string;
      file: { uri: string; name?: string; type?: string };
    }) =>
      Effect.runPromise(
        profileServiceEffect.uploadAvatarWithResilience(userId, file),
      ),

    onSuccess: (avatarUrl, variables) => {
      // Update cache with new avatar URL
      queryClient.setQueryData(
        queryKeys.profile.detail(variables.userId),
        (old: UserProfile | undefined) => {
          if (!old) return old;
          return { ...old, avatarUrl };
        },
      );

      // Invalidate to ensure cache is fresh
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.detail(variables.userId),
      });
    },
  });
};
