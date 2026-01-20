/**
 * Test Mock Utilities
 *
 * Provides ready-to-use mock Layers for testing Effect-TS services.
 * All mocks return sensible defaults that can be overridden per test.
 *
 * @example
 * ```ts
 * import { MockPushNotificationServiceLayer } from "@/effect/utils/test-mocks"
 * import { runEffectWithLayer } from "@/effect/providers/runtime"
 * import { PushNotificationService } from "@/effect/services"
 *
 * test("should register for push notifications", async () => {
 *   const program = Effect.gen(function* () {
 *     const service = yield* PushNotificationService
 *     return yield* service.registerForPushNotifications()
 *   })
 *
 *   const result = await runEffectWithLayer(
 *     program,
 *     MockPushNotificationServiceLayer()
 *   )
 *
 *   expect(result).toBe("mock-token-123")
 * })
 * ```
 */

import { Effect } from 'effect'
import { createMockLayer } from './service-helpers'

// These will be imported after we create the service definitions
// For now, we'll create placeholder types

/**
 * Mock Push Notification Service
 *
 * Provides mock implementations for all push notification operations.
 * All methods return successful responses by default.
 *
 * @example
 * ```ts
 * import { MockPushNotificationServiceLayer } from "@/effect/utils/test-mocks"
 *
 * // Use defaults
 * const testLayer = MockPushNotificationServiceLayer()
 *
 * // Override specific methods
 * const failingLayer = MockPushNotificationServiceLayer({
 *   registerForPushNotifications: Effect.fail(
 *     NotificationError.permissionDenied()
 *   )
 * })
 * ```
 *
 * NOTE: This will be fully implemented after service Tags are created
 */
export const MockPushNotificationServiceLayer = createMockLayer(
  // PushNotificationService, // Will be imported after service definition
  (null as any), // Placeholder
  {
    registerForPushNotifications: Effect.succeed('mock-token-123'),
    registerForPushNotificationsWithResilience: Effect.succeed('mock-token-123'),
    scheduleLocalNotification: (_title: string, _body: string, _data?: any, _triggerSeconds?: number) =>
      Effect.succeed('mock-notification-id'),
    scheduleLocalNotificationWithResilience: (_title: string, _body: string, _data?: any, _triggerSeconds?: number) =>
      Effect.succeed('mock-notification-id'),
    sendLocalNotification: (_title: string, _body: string, _data?: any) =>
      Effect.succeed('mock-notification-id'),
    sendLocalNotificationWithResilience: (_title: string, _body: string, _data?: any) =>
      Effect.succeed('mock-notification-id'),
    cancelAllScheduledNotifications: Effect.succeed(undefined),
    cancelNotification: (_id: string) => Effect.succeed(undefined),
    getAllScheduledNotifications: Effect.succeed([]),
    scheduleTicketExpirationNotification: (
      _ticketId: string,
      _movieTitle: string,
      _showDate: string,
      _showTime: string,
      _expirationDate: Date,
    ) => Effect.succeed('mock-notification-id'),
    scheduleTicketExpirationNotificationWithResilience: (
      _ticketId: string,
      _movieTitle: string,
      _showDate: string,
      _showTime: string,
      _expirationDate: Date,
    ) => Effect.succeed('mock-notification-id'),
    scheduleShowReminderNotification: (
      _ticketId: string,
      _movieTitle: string,
      _showDate: string,
      _showTime: string,
      _showDateTime: Date,
    ) => Effect.succeed('mock-notification-id'),
    scheduleShowReminderNotificationWithResilience: (
      _ticketId: string,
      _movieTitle: string,
      _showDate: string,
      _showTime: string,
      _showDateTime: Date,
    ) => Effect.succeed('mock-notification-id'),
  },
)

/**
 * Mock Auth Service
 *
 * Provides mock implementations for authentication operations.
 *
 * NOTE: This will be fully implemented after service Tags are created
 */
export const MockAuthServiceLayer = createMockLayer(
  // AuthService, // Will be imported after service definition
  (null as any), // Placeholder
  {
    signUp: (_data: any) => Effect.succeed({ user: { id: 'mock-user-id', email: 'test@example.com' } }),
    signIn: (_data: any) => Effect.succeed({ session: { access_token: 'mock-token' } }),
    signOut: () => Effect.succeed(undefined),
    signUpWithResilience: (_data: any) =>
      Effect.succeed({ user: { id: 'mock-user-id', email: 'test@example.com' } }),
    signInWithResilience: (_data: any) => Effect.succeed({ session: { access_token: 'mock-token' } }),
  },
)

/**
 * Mock Wallet Service
 *
 * Provides mock implementations for wallet operations.
 *
 * NOTE: This will be fully implemented after service Tags are created
 */
export const MockWalletServiceLayer = createMockLayer(
  // WalletService, // Will be imported after service definition
  (null as any), // Placeholder
  {
    getWallet: (_userId: string) =>
      Effect.succeed({
        id: 'mock-wallet-id',
        userId: 'mock-user-id',
        balance: 1000,
      }),
    topUp: (_walletId: string, _amount: number) =>
      Effect.succeed({
        id: 'mock-transaction-id',
        amount: 100,
        type: 'topup',
      }),
  },
)

/**
 * Test Layer helper for easy composition
 *
 * Combines multiple mock layers into a single test layer.
 *
 * @example
 * ```ts
 * import { createTestLayer } from "@/effect/utils/test-mocks"
 * import { MockPushNotificationServiceLayer, MockAuthServiceLayer } from "@/effect/utils/test-mocks"
 *
 * const testLayer = createTestLayer(
 *   MockPushNotificationServiceLayer(),
 *   MockAuthServiceLayer()
 * )
 *
 * const result = await runEffectWithLayer(program, testLayer)
 * ```
 */
export const createTestLayer = (...layers: any[]) => {
  // This will use Layer.mergeAll to combine all provided layers
  // Implementation will be completed when we have actual service Tags
  return layers
}

/**
 * Common test scenarios with pre-configured mock layers
 *
 * NOTE: These examples are commented out until we have proper service Tag definitions
 * They demonstrate how to create test scenarios with different behaviors
 */

/**
 * All services succeed (happy path testing)
 *
 * @example
 * ```ts
 * import { AllServicesSuccessLayer } from "@/effect/utils/test-mocks"
 *
 * test("should work with all services", async () => {
 *   const program = Effect.gen(function* () {
 *     const push = yield* PushNotificationService
 *     return yield* push.registerForPushNotifications()
 *   })
 *
 *   const result = await runEffectWithLayer(program, AllServicesSuccessLayer)
 *   expect(result).toBe("mock-token-123")
 * })
 * ```
 */
// export const AllServicesSuccessLayer = createTestLayer(
//   MockPushNotificationServiceLayer(),
//   MockAuthServiceLayer(),
//   MockWalletServiceLayer(),
// )

/**
 * Network failure scenario for testing error handling
 *
 * NOTE: This would require proper error types in the service definitions
 *
 * @example
 * ```ts
 * test("should handle network failures", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.signIn(data)
 *   })
 *
 *   const result = await Effect.runPromise(
 *     Effect.either(
 *       Effect.provide(program, NetworkFailureLayer)
 *     )
 *   )
 *
 *   expect(result._tag).toBe("Left")
 * })
 * ```
 */
// export const NetworkFailureLayer = createTestLayer(
//   MockPushNotificationServiceLayer({
//     registerForPushNotifications: Effect.fail(NotificationError.networkError('Network error')),
//   }),
//   MockAuthServiceLayer({
//     signIn: (_data: any) => Effect.fail(AuthError.signInFailed('Network error')),
//     signUp: (_data: any) => Effect.fail(AuthError.signUpFailed('Network error')),
//   }),
// )

/**
 * Slow services scenario for testing timeouts and loading states
 */
// export const SlowServicesLayer = createTestLayer(
//   MockPushNotificationServiceLayer({
//     registerForPushNotifications: Effect.delay('5 seconds')(Effect.succeed('slow-token')),
//   }),
//   MockAuthServiceLayer({
//     signIn: (_data: any) => Effect.delay('3 seconds')(Effect.succeed({ session: { access_token: 'token' } })),
//   }),
// )
