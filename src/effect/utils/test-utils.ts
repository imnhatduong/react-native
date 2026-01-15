/**
 * Jest Test Utilities for Effect
 *
 * Helper functions to test Effect code with Jest
 *
 * @example
 * ```ts
 * import { runEffectPromise } from "@/effect/utils/test"
 *
 * test("should sign in user", async () => {
 *   const program = signInUser("user@example.com", "password")
 *   const result = await runEffectPromise(program)
 *   expect(result).toEqual({ id: "123", email: "user@example.com" })
 * })
 * ```
 */

import { Effect, Either } from 'effect';

/**
 * Run an Effect and return the Promise result
 * Throws on failure (for use with expect().toThrow())
 */
export const runEffectPromise = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<A> => {
  return Effect.runPromise(effect);
};

/**
 * Run an Effect and return an Either
 * Use this when you expect failures
 */
export const runEffectEither = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<Either.Either<A, E>> => {
  return Effect.runPromise(Effect.either(effect));
};

/**
 * Run an Effect synchronously (only for sync effects)
 */
export const runEffectSync = <E, A>(effect: Effect.Effect<A, E, never>): A => {
  return Effect.runSync(effect);
};

/**
 * Helper to test Effect failures
 *
 * @example
 * ```ts
 * test("should fail with AuthError", async () => {
 *   const program = signInUser("invalid", "wrong")
 *   const error = await expectEffectError(program)
 *   expect(error).toBeInstanceOf(AuthError)
 *   expect(error.message).toBe("Invalid credentials")
 * })
 * ```
 */
export const expectEffectError = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<E> => {
  return Effect.runPromise(Effect.flip(effect));
};

/**
 * Helper to test Effect success
 *
 * @example
 * ```ts
 * test("should return user", async () => {
 *   const program = getUser("123")
 *   const result = await expectEffectSuccess(program)
 *   expect(result.id).toBe("123")
 * })
 * ```
 */
export const expectEffectSuccess = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<A> => {
  return Effect.runPromise(effect);
};
