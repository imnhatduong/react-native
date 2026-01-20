/**
 * Push Token Layer Implementation
 *
 * This layer wraps the existing PushTokenServiceEffect to enable dependency injection.
 * The original PushTokenServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { PushTokenService } from '../services'
import { PushTokenServiceEffect } from '@/services/notification/push-token.effect'

export const PushTokenServiceLive = Layer.effect(
  PushTokenService,
  Effect.gen(function* () {
    return {
      savePushToken: (userId: string, token: string, platform: 'ios' | 'android') =>
        PushTokenServiceEffect.savePushToken(userId, token, platform),
      savePushTokenWithResilience: (userId: string, token: string, platform: 'ios' | 'android') =>
        PushTokenServiceEffect.savePushTokenWithResilience(userId, token, platform),
      getUserPushTokens: (userId: string) =>
        PushTokenServiceEffect.getUserPushTokens(userId),
      getUserPushTokensWithResilience: (userId: string) =>
        PushTokenServiceEffect.getUserPushTokensWithResilience(userId),
      deactivatePushToken: (userId: string, expoPushToken: string) =>
        PushTokenServiceEffect.deactivatePushToken(userId, expoPushToken),
      deactivatePushTokenWithResilience: (userId: string, expoPushToken: string) =>
        PushTokenServiceEffect.deactivatePushTokenWithResilience(userId, expoPushToken),
      deletePushToken: (userId: string, expoPushToken: string) =>
        PushTokenServiceEffect.deletePushToken(userId, expoPushToken),
      deletePushTokenWithResilience: (userId: string, expoPushToken: string) =>
        PushTokenServiceEffect.deletePushTokenWithResilience(userId, expoPushToken),
    } as const
  }),
)
