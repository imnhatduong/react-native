/**
 * Example Jest Tests for Effect Code
 *
 * This file demonstrates how to test Effect programs with Jest
 */

import { AuthError } from '@/effect/errors';
import {
  expectEffectError,
  runEffectEither,
  runEffectPromise,
} from '@/effect/utils/test-utils';
import { Effect, Either } from 'effect';

// ============================================
// Example 1: Testing Simple Effects
// ============================================

describe('Effect with Jest - Simple Effects', () => {
  test('should succeed with Effect.succeed', async () => {
    const program = Effect.succeed(42);

    const result = await runEffectPromise(program);

    expect(result).toBe(42);
  });

  test('should fail with Effect.fail', async () => {
    const program = Effect.fail(AuthError.invalidCredentials());

    await expect(runEffectPromise(program)).rejects.toThrow('Invalid');
  });
});

// ============================================
// Example 2: Testing Effect.gen
// ============================================

describe('Effect with Jest - Effect.gen', () => {
  const getUser = (id: string) =>
    Effect.succeed({
      id,
      name: 'John Doe',
      email: 'john@example.com',
    });

  const getWallet = (userId: string) =>
    Effect.succeed({
      id: 'wallet-123',
      userId,
      balance: 100,
    });

  test('should compose effects with Effect.gen', async () => {
    const program = Effect.gen(function* () {
      const user = yield* getUser('user-123');
      const wallet = yield* getWallet(user.id);
      return { user, wallet };
    });

    const result = await runEffectPromise(program);

    expect(result.user.id).toBe('user-123');
    expect(result.wallet.balance).toBe(100);
  });
});

// ============================================
// Example 3: Testing Error Handling
// ============================================

describe('Effect with Jest - Error Handling', () => {
  const simulateFailure = () => Effect.fail(AuthError.invalidCredentials());

  test('should catch tagged errors', async () => {
    const program = simulateFailure().pipe(
      Effect.catchTag('AuthError', error =>
        Effect.succeed(`Caught: ${error.message}`),
      ),
    );

    const result = await runEffectPromise(program);

    expect(result).toBe('Caught: Invalid email or password');
  });

  test('should fail with specific error', async () => {
    const program = simulateFailure();

    const error = await expectEffectError(program);

    expect(error).toBeInstanceOf(AuthError);
    expect(error._tag).toBe('AuthError');
  });

  test('should handle Either result', async () => {
    const program = simulateFailure();

    const result = await runEffectEither(program);

    expect(Either.isLeft(result)).toBe(true);
    if (Either.isLeft(result)) {
      const error = result.left;
      expect(error._tag).toBe('AuthError');
    }
  });
});

// ============================================
// Example 4: Testing Async Operations
// ============================================

describe('Effect with Jest - Async Operations', () => {
  test('should handle async effects', async () => {
    const asyncOperation = Effect.tryPromise({
      try: async () => {
        // Simulate async operation
        await new Promise(resolve => setTimeout(resolve, 100));
        return { data: 'async result' };
      },
      catch: error => AuthError.networkError(error),
    });

    const result = await runEffectPromise(asyncOperation);

    expect(result.data).toBe('async result');
  });

  test('should handle async failures', async () => {
    const asyncFailure = Effect.tryPromise({
      try: async () => {
        throw new Error('Network error');
      },
      catch: error => AuthError.networkError(error),
    });

    const error = await expectEffectError(asyncFailure);

    expect(error._tag).toBe('AuthError');
    expect(error.message).toContain('Network error');
  });
});

// ============================================
// Example 5: Testing Concurrent Operations
// ============================================

describe('Effect with Jest - Concurrency', () => {
  test('should run effects concurrently', async () => {
    const operation1 = Effect.succeed(1);
    const operation2 = Effect.succeed(2);
    const operation3 = Effect.succeed(3);

    const program = Effect.all([operation1, operation2, operation3], {
      concurrency: 'unbounded',
    });

    const result = await runEffectPromise(program);

    expect(result).toEqual([1, 2, 3]);
  });
});

// ============================================
// Example 6: Real-World Example
// ============================================

describe('Effect with Jest - Real World', () => {
  // Simulated auth service
  const AuthService = {
    signIn: (email: string, password: string) =>
      Effect.gen(function* () {
        if (password === 'wrong') {
          return yield* Effect.fail(AuthError.invalidCredentials());
        }
        if (email === 'network@test.com') {
          return yield* Effect.fail(
            AuthError.networkError(new Error('Connection failed')),
          );
        }
        return yield* Effect.succeed({
          id: 'user-123',
          email,
          token: 'jwt-token',
        });
      }),
  };

  test('should sign in successfully', async () => {
    const program = AuthService.signIn('user@example.com', 'password123');

    const result = await runEffectPromise(program);

    expect(result.id).toBe('user-123');
    expect(result.email).toBe('user@example.com');
    expect(result.token).toBe('jwt-token');
  });

  test('should fail with invalid credentials', async () => {
    const program = AuthService.signIn('user@example.com', 'wrong');

    const error = await expectEffectError(program);

    expect(error._tag).toBe('AuthError');
    expect(error.message).toContain('Invalid');
  });

  test('should handle network errors', async () => {
    const program = AuthService.signIn('network@test.com', 'password123');

    const error = await expectEffectError(program);

    expect(error._tag).toBe('AuthError');
    expect(error.message).toContain('Network');
  });
});
