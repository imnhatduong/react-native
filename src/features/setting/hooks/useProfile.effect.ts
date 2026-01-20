/**
 * Effect-based Profile Hooks
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { queryKeys } from '@/constants';
import { Effect } from 'effect';

// Layers
import { ProfileService, AppLayer } from '@/effect/layers';
import { runEffectWithLayer } from '@/effect/providers/runtime';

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
    queryFn: () => {
      const program = Effect.gen(function* () {
        const service = yield* ProfileService;
        return yield* service.getProfileWithResilience(user!.id);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },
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
    mutationFn: (data: UpdateProfileData) => {
      const program = Effect.gen(function* () {
        const service = yield* ProfileService;
        return yield* service.updateProfileWithResilience(user!.id, data);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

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
      file: { uri: string; name?: string; type?: string; oldAvatarUrl?: string };
    }) => {
      const program = Effect.gen(function* () {
        const service = yield* ProfileService;
        return yield* service.uploadAvatarWithResilience(userId, file);
      });
      return Effect.runPromise(Effect.provide(program, AppLayer));
    },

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
