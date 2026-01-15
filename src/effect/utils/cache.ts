/**
 * Cache Utilities for Effect
 *
 * Helper functions for caching Effect results
 *
 * @see https://effect.website/docs/caching/caching-effects
 */

import { Effect } from 'effect';

/**
 * Common caching patterns with Effect
 *
 * @example
 * ```ts
 * import { Effect } from "effect"
 *
 * // Memoize a function
 * const memoizedFn = Effect.cachedFunction((id: string) =>
 *   fetchUser(id)
 * )
 *
 * // Cache an effect forever
 * const cached = Effect.cached(expensiveTask)
 *
 * // Cache with TTL
 * const cachedTTL = Effect.cachedWithTTL(
 *   expensiveTask,
 *   "30 seconds"
 * )
 *
 * // Execute once
 * const onceTask = Effect.once(expensiveTask)
 * ```
 */

// Re-exports for convenience
export const cachedFunction = Effect.cachedFunction;
export const cacheForever = Effect.cached;
export const cacheWithTTL = Effect.cachedWithTTL;
export const cacheWithInvalidation = Effect.cachedInvalidateWithTTL;
export const once = Effect.once;
