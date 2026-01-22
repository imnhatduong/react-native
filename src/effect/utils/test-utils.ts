/**
 * Jest Test Utilities for Effect with Layer Support
 *
 * Helper functions to test Effect code with Jest and Layer DI
 *
 * @example
 * ```ts
 * import { runEffect, runEffectWithLayer } from "@/effect/utils/test-utils"
 * import { MockAuthServiceLayer } from "@/effect/utils/test-mocks"
 * import { AuthService } from "@/effect/services"
 *
 * // Simple test without dependencies
 * test("should return value", async () => {
 *   const program = Effect.succeed(42)
 *   const result = await runEffect(program)
 *   expect(result).toBe(42)
 * })
 *
 * // Test with mocked service dependencies
 * test("should sign in user", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.signIn({ email: "test@example.com", password: "password" })
 *   })
 *
 *   const result = await runEffectWithLayer(program, MockAuthServiceLayer())
 *   expect(result).toHaveProperty("user")
 * })
 * ```
 */

import { Effect, Either, Layer } from 'effect';

// ============================================
// Basic Effect Running (No Dependencies)
// ============================================

/**
 * Run an Effect and return the Promise result
 * Throws on failure (for use with expect().toThrow())
 *
 * @example
 * ```ts
 * test("should succeed", async () => {
 *   const program = Effect.succeed(42)
 *   const result = await runEffect(program)
 *   expect(result).toBe(42)
 * })
 * ```
 */
export const runEffect = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<A> => {
  return Effect.runPromise(effect);
};

/**
 * Run an Effect synchronously (only for sync effects)
 */
export const runEffectSync = <E, A>(effect: Effect.Effect<A, E, never>): A => {
  return Effect.runSync(effect);
};

// ============================================
// Layer Support for Dependency Injection
// ============================================

/**
 * Run an Effect with a Layer (dependency injection)
 *
 * @example
 * ```ts
 * import { runEffectWithLayer } from "@/effect/utils/test-utils"
 * import { MockAuthServiceLayer } from "@/effect/utils/test-mocks"
 * import { AuthService } from "@/effect/services"
 *
 * test("should sign in user", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.signIn({ email: "test@example.com", password: "password" })
 *   })
 *
 *   const result = await runEffectWithLayer(program, MockAuthServiceLayer())
 *   expect(result).toHaveProperty("user")
 * })
 * ```
 */
export const runEffectWithLayer = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R, unknown, never>,
): Promise<A> => {
  const providedProgram = Effect.provide(effect, layer);
  return Effect.runPromise(providedProgram);
};

/**
 * Run an Effect with multiple Layers
 *
 * @example
 * ```ts
 * import { runEffectWithLayers } from "@/effect/utils/test-utils"
 * import { MockAuthServiceLayer, MockWalletServiceLayer } from "@/effect/utils/test-mocks"
 * import { createTestLayer } from "@/effect/utils/test-mocks"
 *
 * test("should use multiple services", async () => {
 *   const testLayer = createTestLayer(
 *     MockAuthServiceLayer(),
 *     MockWalletServiceLayer()
 *   )
 *
 *   const result = await runEffectWithLayers(program, ...[MockAuthServiceLayer(), MockWalletServiceLayer()])
 * })
 * ```
 */
export const runEffectWithLayers = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layers: Layer.Layer<any, any, any>[],
): Promise<A> => {
  const mergedLayer = Layer.mergeAll(
    layers[0] || Layer.discard,
    layers[1] || Layer.discard,
    layers[2] || Layer.discard,
    layers[3] || Layer.discard,
    layers[4] || Layer.discard,
  );
  const providedProgram = Effect.provide(effect, mergedLayer) as Effect.Effect<
    A,
    E,
    never
  >;
  return Effect.runPromise(providedProgram);
};

// ============================================
// Error Testing
// ============================================

/**
 * Run an Effect and return an Either
 * Use this when you expect failures
 *
 * @example
 * ```ts
 * test("should handle failure", async () => {
 *   const program = Effect.fail(new Error("Failed"))
 *   const result = await runEffectEither(program)
 *   expect(result._tag).toBe("Left")
 * })
 * ```
 */
export const runEffectEither = <E, A>(
  effect: Effect.Effect<A, E, never>,
): Promise<Either.Either<A, E>> => {
  return Effect.runPromise(Effect.either(effect));
};

/**
 * Run an Effect with Layer and return an Either
 *
 * @example
 * ```ts
 * test("should handle service failure", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.signIn(invalidData)
 *   })
 *
 *   const result = await runEffectEitherWithLayer(program, MockAuthServiceLayer({
 *     signIn: Effect.fail(AuthError.signInFailed("Invalid credentials"))
 *   }))
 *
 *   expect(result._tag).toBe("Left")
 * })
 * ```
 */
export const runEffectEitherWithLayer = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R, unknown, never>,
): Promise<Either.Either<A, E>> => {
  const providedProgram = Effect.provide(Effect.either(effect), layer);
  return Effect.runPromise(providedProgram);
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
 * Helper to test Effect failures with Layer
 *
 * @example
 * ```ts
 * test("should fail with AuthError from service", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.signIn(invalidData)
 *   })
 *
 *   const error = await expectEffectErrorWithLayer(
 *     program,
 *     MockAuthServiceLayer({
 *       signIn: Effect.fail(AuthError.signInFailed("Invalid credentials"))
 *     })
 *   )
 *
 *   expect(error).toBeInstanceOf(AuthError)
 * })
 * ```
 */
export const expectEffectErrorWithLayer = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R, unknown, never>,
): Promise<E> => {
  const providedProgram = Effect.provide(Effect.flip(effect), layer);
  return Effect.runPromise(providedProgram);
};

// ============================================
// Success Testing
// ============================================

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

/**
 * Helper to test Effect success with Layer
 *
 * @example
 * ```ts
 * test("should return user from service", async () => {
 *   const program = Effect.gen(function* () {
 *     const auth = yield* AuthService
 *     return yield* auth.getSession()
 *   })
 *
 *   const result = await expectEffectSuccessWithLayer(program, MockAuthServiceLayer())
 *   expect(result).toHaveProperty("user")
 * })
 * ```
 */
export const expectEffectSuccessWithLayer = <E, A, R>(
  effect: Effect.Effect<A, E, R>,
  layer: Layer.Layer<R, unknown, never>,
): Promise<A> => {
  const providedProgram = Effect.provide(effect, layer);
  return Effect.runPromise(providedProgram);
};
