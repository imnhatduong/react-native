/**
 * Effect-based Profile Service
 *
 * This service uses Effect-TS for type-safe error handling, retry, and timeout.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from "effect";
import * as FileSystem from "expo-file-system/legacy";
import { decode } from "base64-arraybuffer";

// Error types
import { SettingError } from "@/effect/errors";

// Services
import { supabase } from "@/services/supabase/client";

// Types
import { UpdateProfileData, UserProfile } from "@/features/auth/types/auth";

// Utils
import { keysToCamel } from "@/utils/convert";

// Schedules
import { retrySchedule } from "@/effect/utils/schedule";

/**
 * ProfileServiceEffect - Effect-based profile service with type-safe errors
 *
 * All methods return Effect<Success, SettingError, Requirements>
 */
export class ProfileServiceEffect {
  /**
   * Get user profile by user ID
   *
   * @returns Effect<UserProfile, SettingError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const profile = yield* ProfileServiceEffect.getProfile(userId)
   *   return profile
   * })
   * ```
   */
  static getProfile(userId: string) {
    return Effect.tryPromise({
      try: () =>
        supabase
          .from("user_profiles")
          .select("*")
          .eq("id", userId)
          .single()
          .then(({ data, error }) => {
            if (error) throw error;
            return keysToCamel(data) as UserProfile;
          }),
      catch: (error) =>
        SettingError.profileLoadFailed(
          `Failed to load profile for user ${userId}`,
          error,
        ),
    });
  }

  /**
   * Get user profile with retry and timeout
   *
   * - Retries up to 3 times with exponential backoff
   * - Times out after 10 seconds
   *
   * @returns Effect<UserProfile, SettingError, never>
   */
  static getProfileWithResilience(userId: string) {
    return pipe(
      ProfileServiceEffect.getProfile(userId),
      Effect.retry(retrySchedule),
      Effect.timeout("10 seconds"),
    );
  }

  /**
   * Update user profile
   *
   * @returns Effect<UserProfile, SettingError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const updated = yield* ProfileServiceEffect.updateProfile(userId, {
   *     fullName: "John Doe",
   *     phoneNumber: "1234567890"
   *   })
   *   return updated
   * })
   * ```
   */
  static updateProfile(userId: string, data: UpdateProfileData): Effect.Effect<UserProfile, SettingError> {
    return Effect.gen(function* () {
      // Validate input data (throws SettingError if invalid)
      yield* Effect.sync(() => validateUpdateProfileData(data));

      // Update profile in database
      const profile = yield* Effect.tryPromise({
        try: () =>
          supabase
            .from("user_profiles")
            .update({
              address: data.address,
              email: data.email,
              avatar_url: data.avatarUrl,
              full_name: data.fullName,
              phone_number: data.phoneNumber,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userId)
            .select()
            .single()
            .then(({ data: profile, error }) => {
              if (error) throw error;
              return keysToCamel(profile) as UserProfile;
            }),
        catch: (error) =>
          SettingError.profileUpdateFailed(
            `Failed to update profile for user ${userId}`,
            error,
          ),
      });

      return profile;
    });
  }

  /**
   * Update user profile with retry and timeout
   *
   * - Retries up to 3 times with exponential backoff
   * - Times out after 15 seconds
   *
   * @returns Effect<UserProfile, SettingError, never>
   */
  static updateProfileWithResilience(userId: string, data: UpdateProfileData) {
    return pipe(
      ProfileServiceEffect.updateProfile(userId, data),
      Effect.retry(retrySchedule),
      Effect.timeout("15 seconds"),
    );
  }

  /**
   * Upload avatar and return URL
   *
   * This method:
   * 1. Gets the current profile
   * 2. Deletes the old avatar if it exists
   * 3. Uploads the new avatar
   * 4. Updates the profile with the new avatar URL
   *
   * @returns Effect<string, SettingError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   const avatarUrl = yield* ProfileServiceEffect.uploadAvatar(userId, {
   *     uri: "file://...",
   *     type: "image/jpeg"
   *   })
   *   return avatarUrl
   * })
   * ```
   */
  static uploadAvatar(
    userId: string,
    file: { uri: string; type?: string; name?: string },
  ): Effect.Effect<string, SettingError> {
    return Effect.gen(function* () {
      // Get current profile to check for existing avatar
      const profile = yield* ProfileServiceEffect.getProfile(userId);

      // Delete old avatar if it exists
      if (profile.avatarUrl) {
        yield* ProfileServiceEffect.deleteAvatar(profile.avatarUrl);
      }

      // Validate file size (max 5MB)
      const fileInfo = yield* Effect.tryPromise({
        try: () => FileSystem.getInfoAsync(file.uri),
        catch: (error) =>
          SettingError.avatarUploadFailed(
            "Failed to read file info",
            error,
          ),
      });

      if (fileInfo.exists && fileInfo.size && fileInfo.size > 5 * 1024 * 1024) {
        return yield* Effect.fail(
          SettingError.avatarTooLarge(5),
        );
      }

      // Generate unique filename
      const fileExt = file.uri.split(".").pop() || "jpg";
      const fileName = `${userId}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Read file as base64
      const base64 = yield* Effect.tryPromise({
        try: () =>
          FileSystem.readAsStringAsync(file.uri, {
            encoding: FileSystem.EncodingType.Base64,
          }),
        catch: (error) =>
          SettingError.avatarUploadFailed("Failed to read file", error),
      });

      // Convert base64 to ArrayBuffer
      const arrayBuffer = yield* Effect.sync(() => decode(base64));

      // Upload to Supabase storage
      const { data, error: uploadError } = yield* Effect.tryPromise({
        try: () =>
          supabase.storage
            .from("user-avatar")
            .upload(filePath, arrayBuffer, {
              cacheControl: "3600",
              contentType: file.type || "image/jpeg",
              upsert: true,
            }),
        catch: (error) =>
          SettingError.avatarUploadFailed(
            "Failed to upload avatar to storage",
            error,
          ),
      });

      // Check if upload succeeded
      if (!data || !data.path) {
        return yield* Effect.fail(
          SettingError.avatarUploadFailed("Upload failed - no path returned"),
        );
      }

      // Get public URL
      const publicUrl = yield* Effect.sync(() => {
        const { data: urlData } = supabase.storage
          .from("user-avatar")
          .getPublicUrl(data.path);
        return urlData.publicUrl;
      });

      // Update profile with new avatar URL
      yield* ProfileServiceEffect.updateProfile(userId, {
        avatarUrl: publicUrl,
      });

      return publicUrl;
    }) as Effect.Effect<string, SettingError>;
  }

  /**
   * Upload avatar with retry and timeout
   *
   * - Retries up to 3 times with exponential backoff
   * - Times out after 30 seconds (uploads can be slow)
   *
   * @returns Effect<string, SettingError, never>
   */
  static uploadAvatarWithResilience(
    userId: string,
    file: { uri: string; type?: string; name?: string },
  ) {
    return pipe(
      ProfileServiceEffect.uploadAvatar(userId, file),
      Effect.retry(retrySchedule),
      Effect.timeout("30 seconds"),
    );
  }

  /**
   * Delete avatar from storage
   *
   * @returns Effect<void, SettingError, never>
   *
   * @example
   * ```ts
   * const program = Effect.gen(function* () {
   *   yield* ProfileServiceEffect.deleteAvatar(avatarUrl)
   * })
   * ```
   */
  static deleteAvatar(avatarUrl: string): Effect.Effect<void, SettingError> {
    return Effect.gen(function* () {
      // Parse URL to get file path
      const urlParts = avatarUrl.split("/avatars/");
      if (urlParts.length < 2) {
        return yield* Effect.fail(
          SettingError.avatarDeleteFailed("Invalid avatar URL format"),
        );
      }
      const filePath = `avatars/${urlParts[1]}`;

      // Delete from Supabase storage
      yield* Effect.tryPromise({
        try: () =>
          supabase.storage.from("user-avatar").remove([filePath]).then(({ error }) => {
            if (error) throw error;
          }),
        catch: (error) =>
          SettingError.avatarDeleteFailed(
            `Failed to delete avatar at ${filePath}`,
            error,
          ),
      });
    }) as Effect.Effect<void, SettingError>;
  }
}

/**
 * Validate update profile data
 *
 * Simplified validation that returns undefined if valid, or throws if invalid
 */
function validateUpdateProfileData(data: UpdateProfileData): void {
  // Validate email format
  if (data.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      throw SettingError.invalidProfileData("Invalid email format");
    }
  }

  // Validate phone number format (basic)
  if (data.phoneNumber) {
    const phoneRegex = /^\d{10,15}$/;
    if (!phoneRegex.test(data.phoneNumber.replace(/[\s-]/g, ""))) {
      throw SettingError.invalidProfileData(
        "Invalid phone number format (must be 10-15 digits)",
      );
    }
  }

  // Validate name length
  if (data.fullName && data.fullName.length < 2) {
    throw SettingError.invalidProfileData(
      "Full name must be at least 2 characters",
    );
  }
}

/**
 * Export singleton instance (optional, you can also use static methods)
 */
export const profileServiceEffect = ProfileServiceEffect;
