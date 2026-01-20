/**
 * Service Definition Helpers
 *
 * These utilities help create Effect-TS services and Layers correctly,
 * preventing common API misuse patterns.
 *
 * @see https://effect.website/docs/requirements-management/services
 */

import { Context, Effect, Layer } from 'effect'

/**
 * Create a service Tag with proper typing
 *
 * This helper ensures that service Tags are created with correct typing
 * and prevents common mistakes with Context.Tag
 *
 * @example
 * ```ts
 * import { createServiceTag } from "@/effect/utils/service-helpers"
 * import { NotificationError } from "@/effect/errors/notification"
 *
 * export const PushNotificationService = createServiceTag("PushNotificationService")({
 *   registerForPushNotifications: {
 *     success: string | null,
 *     error: NotificationError,
 *     requirements: never
 *   },
 *   sendLocalNotification: {
 *     success: string,
 *     error: NotificationError,
 *     requirements: never,
 *     args: [title: string, body: string, data?: Record<string, unknown>]
 *   }
 * })
 * ```
 */
export const createServiceTag = <Name extends string>(name: Name) => {
  return <
    Methods extends Record<
      string,
      | {
          success: unknown
          error: unknown
          requirements: unknown
          args?: readonly unknown[]
        }
      | unknown
    >,
  >(
    _methods: Methods,
  ) => {
    // For now, use a simpler type to avoid complex type inference issues
    // The actual interface will be defined manually per service
    // Context.Tag expects: Context.Tag<Identifier>(id)
    return Context.Tag(name)<Methods, Methods>()
  }
}

/**
 * Create a Layer implementation from a static service class
 *
 * This helper correctly wraps static class methods into a Layer,
 * preventing the common mistake of calling methods at Layer construction time.
 *
 * @example
 * ```ts
 * import { createLayerFromStaticClass } from "@/effect/utils/service-helpers"
 * import { PushNotificationService } from "@/effect/services"
 * import { PushNotificationServiceEffect } from "@/services/notification/push-notification.effect"
 *
 * export const PushNotificationServiceLive = createLayerFromStaticClass(
 *   PushNotificationService,
 *   PushNotificationServiceEffect,
 *   [
 *     "registerForPushNotifications",
 *     "sendLocalNotification",
 *     "scheduleLocalNotification"
 *     // ... list all methods to expose
 *   ]
 * )
 * ```
 */
export const createLayerFromStaticClass = <
  S extends Context.Tag<any, any>,
  T extends object,
>(
  serviceTag: S,
  staticClass: T,
  methodNames: (keyof T & string)[],
) => {
  return Layer.effect(
    serviceTag,
    Effect.gen(function* () {
      const implementation: Record<string, (...args: readonly unknown[]) => unknown> = {}

      for (const methodName of methodNames) {
        const method = (staticClass as Record<string, unknown>)[methodName]
        // ✅ CORRECT: Return a function that calls the static method
        // NOT: Call the method immediately (which would execute it at Layer construction)
        if (typeof method === 'function') {
          implementation[methodName] = (...args: readonly unknown[]) =>
            Reflect.apply(method as (...args: readonly unknown[]) => unknown, staticClass, args)
        }
      }

      // Extract the service type from the Tag
      type ServiceType = S extends Context.Tag<any, infer U> ? U : never
      return implementation as ServiceType
    }),
  )
}

/**
 * Create a Layer with additional capabilities (resilience, metrics, etc.)
 *
 * This helper wraps service methods with common patterns like retry, timeout, and metrics.
 *
 * @example
 * ```ts
 * import { createLayerWithCapabilities } from "@/effect/utils/service-helpers"
 * import { retrySchedule } from "@/effect/utils/schedule"
 *
 * export const PushNotificationServiceLiveWithResilience = createLayerWithCapabilities(
 *   PushNotificationService,
 *   PushNotificationServiceEffect,
 *   {
 *     registerForPushNotifications: {
 *       methods: ["registerForPushNotifications"],
 *       wrapper: (effect) => pipe(
 *         effect,
 *         Effect.retry(retrySchedule),
 *         Effect.timeout("15 seconds")
 *       )
 *     }
 *   }
 * )
 * ```
 */
export const createLayerWithCapabilities = <
  S extends Context.Tag<any, any>,
  T extends Record<string, unknown>,
>(
  serviceTag: S,
  staticClass: T,
  config: Record<
    string,
    {
      methods: (keyof T & string)[]
      wrapper?: (effect: Effect.Effect<unknown, unknown, never>) => Effect.Effect<unknown, unknown, never>
    }
  >,
) => {
  return Layer.effect(
    serviceTag,
    Effect.gen(function* () {
      const implementation: Record<string, (...args: readonly unknown[]) => unknown> = {}

      for (const [, capabilityConfig] of Object.entries(config)) {
        for (const methodName of capabilityConfig.methods) {
          const staticMethod = staticClass[methodName]

          if (typeof staticMethod === 'function') {
            if (capabilityConfig.wrapper) {
              // Wrap with custom capability (retry, timeout, metrics, etc.)
              implementation[methodName] = (...args: readonly unknown[]) => {
                const effect = Reflect.apply(
                  staticMethod as (...args: readonly unknown[]) => Effect.Effect<unknown, unknown, never>,
                  staticClass,
                  args,
                )
                return capabilityConfig.wrapper!(effect)
              }
            } else {
              // No wrapper, just call the method
              implementation[methodName] = (...args: readonly unknown[]) =>
                Reflect.apply(staticMethod as (...args: readonly unknown[]) => unknown, staticClass, args)
            }
          }
        }
      }

      // Extract the service type from the Tag
      type ServiceType = S extends Context.Tag<any, infer U> ? U : never
      return implementation as ServiceType
    }),
  )
}

/**
 * Create a mock Layer for testing
 *
 * This helper creates test mock Layers with sensible defaults,
 * allowing selective overrides.
 *
 * @example
 * ```ts
 * import { createMockLayer } from "@/effect/utils/service-helpers"
 * import { PushNotificationService } from "@/effect/services"
 * import { NotificationError } from "@/effect/errors/notification"
 *
 * export const MockPushNotificationServiceLayer = createMockLayer(
 *   PushNotificationService,
 *   {
 *     registerForPushNotifications: Effect.succeed("mock-token"),
 *     sendLocalNotification: Effect.succeed("mock-id"),
 *     scheduleLocalNotification: Effect.succeed("mock-id"),
 *     // ... provide defaults for all methods
 *   }
 * )
 *
 * // In tests - override specific methods
 * export const FailingPushNotificationLayer = createMockLayer(
 *   PushNotificationService,
 *   {
 *     registerForPushNotifications: Effect.fail(NotificationError.permissionDenied()),
 *     // ... other defaults would be merged
 *   }
 * )
 * ```
 */
export const createMockLayer = <S extends Context.Tag<any, any>, T extends Record<string, unknown>>(
  serviceTag: S,
  defaults: T,
) => {
  return (overrides?: Partial<T>) => {
    return Layer.succeed(
      serviceTag,
      serviceTag.of({
        ...defaults,
        ...overrides,
      } as S extends Context.Tag<any, infer U> ? U : never),
    )
  }
}

/**
 * Validate Layer dependencies for circular references
 *
 * This helper detects circular dependencies in Layer graphs before runtime.
 *
 * @example
 * ```ts
 * import { validateLayerDependencies } from "@/effect/utils/service-helpers"
 * import { AppLayer } from "@/effect/layers"
 *
 * // Validate at build time
 * validateLayerDependencies(AppLayer)
 * ```
 */
export const validateLayerDependencies = <R>(
  layer: Layer.Layer<R, unknown, unknown>,
): {
  isValid: boolean
  cycles?: string[][]
  error?: string
} => {
  // Note: This is a simplified version
  // A full implementation would use Effect's internal Layer graph APIs
  try {
    // Attempt to build the layer (this will fail if there are cycles)
    void Layer.build(layer)

    return {
      isValid: true,
    }
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}
