/**
 * Effect Runtime Configuration
 *
 * This file sets up the runtime for running Effect programs in React Native.
 *
 * @see https://effect.website/docs/runtime/
 */

import { Effect } from 'effect';

/**
 * Run an Effect program and return a Promise
 *
 * This is a convenience wrapper for use in React components
 *
 * @example
 * ```ts
 * import { runEffect } from "@/effect/providers/runtime"
 *
 * const handleSubmit = async () => {
 *   const result = await runEffect(authService.signIn(data))
 *   // Handle result
 * }
 * ```
 */
export const runEffect = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<A> => {
  return Effect.runPromise(effect);
};

/**
 * Run an Effect program synchronously (only for sync effects)
 *
 * Use this only for effects that don't involve async operations
 */
export const runSync = <E, A>(effect: Effect.Effect<A, E, never>): A => {
  return Effect.runSync(effect);
};
