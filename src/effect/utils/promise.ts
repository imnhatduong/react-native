/**
 * Promise Utilities for Effect
 *
 * Helper functions to convert Promise-based APIs to Effect
 *
 * @see https://effect.website/docs/getting-started/creating-effects
 */

import { Effect } from 'effect';

/**
 * Wrap a Promise that returns void (for fire-and-forget operations)
 *
 * @example
 * ```ts
 * const clearCache = () =>
 *   Effect.tryPromise({
 *     try: () => AsyncStorage.clear(),
 *     catch: (error) => new StorageError("Failed to clear cache", error)
 *   })
 * ```
 */
export const tryPromiseVoid = <E extends Error>(options: {
  readonly try: () => Promise<void>;
  readonly catch: (error: unknown) => E;
}): Effect.Effect<void, E> => {
  return Effect.tryPromise(options);
};

/**
 * Safely parse a URL
 *
 * @example
 * ```ts
 * const url = yield* safeParseUrl("https://example.com")
 * ```
 */
export const safeParseUrl = (urlString: string) =>
  Effect.try({
    try: () => new URL(urlString),
    catch: error => new Error(`Invalid URL: ${urlString}`),
  });
