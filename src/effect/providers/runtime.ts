/**
 * Effect Runtime Configuration
 *
 * This file sets up the runtime for running Effect programs in React Native
 * with built-in tracing and metrics support.
 *
 * @see https://effect.website/docs/runtime/
 */

import { Effect, Layer } from 'effect';

// Tracing and metrics
import { withMetrics } from '@/effect/telemetry/metrics';
import { enableGlobalTracing, withTracing } from '@/effect/telemetry/tracing';

// Dev Tools
import {
  DevToolsLive,
  enableGlobalDevTools,
} from '@/effect/providers/devtools';

/**
 * Development mode flag
 */
const isDevelopment = __DEV__;

/**
 * Enable global tracing and Dev Tools in development
 */
if (isDevelopment) {
  enableGlobalTracing();
  enableGlobalDevTools();
}

/**
 * Dev Tools Layer (for manual providing)
 *
 * @example
 * ```ts
 * import { DevToolsLive } from "@/effect/providers/runtime"
 *
 * Effect.runPromise(
 *   Effect.provide(program, DevToolsLive)
 * )
 * ```
 */
export { DevToolsLive };

/**
 * Run an Effect program with tracing, metrics, and Dev Tools enabled
 *
 * This is the recommended way to run Effect programs in React Native
 *
 * @example
 * ```ts
 * import { runEffect } from "@/effect/providers/runtime"
 *
 * const handleSubmit = async () => {
 *   const result = await runEffect(
 *     authService.signIn(data),
 *     'auth_sign_in',
 *     AppMetrics.authSignInCount,
 *     AppMetrics.authSignInFailed
 *   )
 *   // Handle result
 * }
 * ```
 */
export const runEffect = <E, A>(
  effect: Effect.Effect<A, E, never>,
  name?: string,
  successMetric?: string,
  failureMetric?: string,
): Promise<A> => {
  let program = effect;

  // Add Dev Tools layer in development
  if (isDevelopment) {
    program = Effect.provide(program, DevToolsLive);
  }

  // Add tracing if in development or name provided
  if (isDevelopment || name) {
    program = withTracing(program);
  }

  // Add metrics if provided
  if (name && successMetric && failureMetric) {
    program = withMetrics(name, successMetric, failureMetric, program);
  }

  return Effect.runPromise(program);
};

/**
 * Run an Effect program synchronously (only for sync effects)
 *
 * Use this only for effects that don't involve async operations
 */
export const runSync = <E, A>(effect: Effect.Effect<A, E, never>): A => {
  return Effect.runSync(effect);
};

/**
 * Run an Effect program with a custom layer and optional metrics
 *
 * Useful for testing with mock dependencies or for using Layer-based DI
 *
 * @example
 * ```ts
 * import { runEffectWithLayer } from "@/effect/providers/runtime"
 * import { AppLayer } from "@/effect/layers"
 *
 * const program = Effect.gen(function* () {
 *   const service = yield* ServiceTag
 *   return yield* service.operation()
 * })
 *
 * const result = await runEffectWithLayer(
 *   program,
 *   AppLayer,
 *   'operation_name',
 *   successMetric,
 *   failureMetric
 * )
 * ```
 */
export const runEffectWithLayer = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R>,
  name?: string,
  successMetric?: string,
  failureMetric?: string,
): Promise<A> => {
  let program = effect;

  // Merge Dev Tools layer with the custom layer
  const finalLayer = isDevelopment ? Layer.merge(layer, DevToolsLive) : layer;

  // Provide dependencies
  program = Effect.provide(program, finalLayer);

  // Add tracing if in development or name provided
  if (isDevelopment || name) {
    program = withTracing(program);
  }

  // Add metrics if provided
  if (name && successMetric && failureMetric) {
    program = withMetrics(name, successMetric, failureMetric, program);
  }

  return Effect.runPromise(program as Effect.Effect<A, E, never>);
};
