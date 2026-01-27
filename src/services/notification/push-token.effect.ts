/**
 * Push Token Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of push token operations with:
 * - Type-safe error handling using NotificationError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Push token management
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Types
import { PushToken } from '@/types/notification';

// Utils
import { keysToCamel } from '@/utils/convert';

// Supabase
import { supabase } from '../supabase/client';

// Error
import { NotificationError } from '@/effect/errors/notification';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Push Token Service - Effect-based implementation
 */
export class PushTokenServiceEffect {
  /**
   * Save push token to Supabase
   */
  static savePushToken(
    userId: string,
    expoPushToken: string,
    platform: 'ios' | 'android',
    deviceId?: string,
  ) {
    return Effect.gen(function* () {
      // Skip saving null/empty tokens (iOS simulator case)
      if (!expoPushToken || expoPushToken.trim() === '') {
        return;
      }

      // Check if token already exists
      const { data: existingToken } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('push_tokens')
            .select('id')
            .eq('user_id', userId)
            .eq('expo_push_token', expoPushToken)
            .single();

          return result;
        },
        catch: error =>
          NotificationError.getUserTokensFailed(error),
      });

      if (existingToken) {
        // Update existing token
        const { error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase
              .from('push_tokens')
              .update({
                is_active: true,
                updated_at: new Date().toISOString(),
              })
              .eq('id', existingToken.id);

            return result;
          },
          catch: error =>
            NotificationError.tokenSaveFailed(error),
        });

        if (error) {
          return yield* NotificationError.tokenSaveFailed(error);
        }
      } else {
        // Insert new token
        const { error } = yield* Effect.tryPromise({
          try: async () => {
            const result = await supabase.from('push_tokens').insert({
              user_id: userId,
              expo_push_token: expoPushToken,
              device_id: deviceId,
              platform,
              is_active: true,
            });

            return result;
          },
          catch: error =>
            NotificationError.tokenSaveFailed(error),
        });

        if (error) {
          return yield* NotificationError.tokenSaveFailed(error);
        }
      }
    });
  }

  /**
   * Save push token with resilience
   */
  static savePushTokenWithResilience(
    userId: string,
    expoPushToken: string,
    platform: 'ios' | 'android',
    deviceId?: string,
  ) {
    return pipe(
      PushTokenServiceEffect.savePushToken(
        userId,
        expoPushToken,
        platform,
        deviceId,
      ),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Saving push token timed out'),
      ),
    );
  }

  /**
   * Get active push tokens for user
   */
  static getUserPushTokens(userId: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('push_tokens')
            .select('*')
            .eq('user_id', userId)
            .eq('is_active', true);

          return result;
        },
        catch: error =>
          NotificationError.getUserTokensFailed(error),
      });

      if (error) {
        return yield* NotificationError.getUserTokensFailed(error);
      }

      const tokens = keysToCamel(data || []) as PushToken[];

      return tokens;
    });
  }

  /**
   * Get user push tokens with resilience
   */
  static getUserPushTokensWithResilience(userId: string) {
    return pipe(
      PushTokenServiceEffect.getUserPushTokens(userId),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Fetching push tokens timed out'),
      ),
    );
  }

  /**
   * Deactivate push token
   */
  static deactivatePushToken(userId: string, expoPushToken: string) {
    return Effect.gen(function* () {
      const { error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('push_tokens')
            .update({ is_active: false })
            .eq('user_id', userId)
            .eq('expo_push_token', expoPushToken);

          return result;
        },
        catch: error =>
          NotificationError.deactivationFailed(error),
      });

      if (error) {
        return yield* NotificationError.deactivationFailed(error);
      }
    });
  }

  /**
   * Deactivate push token with resilience
   */
  static deactivatePushTokenWithResilience(userId: string, expoPushToken: string) {
    return pipe(
      PushTokenServiceEffect.deactivatePushToken(userId, expoPushToken),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Deactivating push token timed out'),
      ),
    );
  }

  /**
   * Delete push token
   */
  static deletePushToken(userId: string, expoPushToken: string) {
    return Effect.gen(function* () {
      const { error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('push_tokens')
            .delete()
            .eq('user_id', userId)
            .eq('expo_push_token', expoPushToken);

          return result;
        },
        catch: error =>
          NotificationError.deletionFailed(error),
      });

      if (error) {
        return yield* NotificationError.deletionFailed(error);
      }
    });
  }

  /**
   * Delete push token with resilience
   */
  static deletePushTokenWithResilience(userId: string, expoPushToken: string) {
    return pipe(
      PushTokenServiceEffect.deletePushToken(userId, expoPushToken),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Deleting push token timed out'),
      ),
    );
  }
}

/**
 * Export singleton instance
 */
export const pushTokenServiceEffect = PushTokenServiceEffect;
