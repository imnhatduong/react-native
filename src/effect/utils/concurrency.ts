/**
 * Concurrency Utilities for Effect
 *
 * Helper functions for managing concurrent operations
 *
 * @see https://effect.website/docs/concurrency/basic-concurrency
 */

import { Effect } from 'effect';

/**
 * Common concurrency patterns with Effect
 *
 * @example
 * ```ts
 * import { Effect } from "effect"
 *
 * // Run effects in parallel
 * const program = Effect.all([
 *   operation1,
 *   operation2,
 *   operation3
 * ], { concurrency: "unbounded" })
 *
 * // Process array in parallel
 * const result = yield* Effect.forEach(items, (item) =>
 *   processItem(item),
 *   { concurrency: 5 }
 * )
 *
 * // Race - first to complete wins
 * const winner = yield* Effect.race(
 *   fetchDataFromAPI(),
 *   timeoutAfter("5 seconds")
 * )
 *
 * // All successes, ignore failures
 * const results = yield* Effect.allSuccesses([
 *   fetchFromSource1(),
 *   fetchFromSource2(),
 *   fetchFromSource3()
 * ])
 * ```
 */

// Re-exports for convenience
export const allSuccesses = Effect.allSuccesses;
export const race = Effect.race;
