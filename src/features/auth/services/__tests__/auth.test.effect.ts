/**
 * AuthService Tests - Effect-TS Layer & DI Pattern
 *
 * This file demonstrates how to test Effect-TS services using Layer and DI.
 * Compare this with the traditional Jest mocking approach in auth.test.ts
 *
 * Benefits of this approach:
 * 1. Type-safe dependency injection
 * 2. No complex jest.mock() setup
 * 3. Easy to compose different test scenarios
 * 4. Error handling is explicit and testable
 * 5. Mocks can be overridden per test
 */

import { Effect } from 'effect';
import { describe, test, expect } from '@jest/globals';
import { AuthService } from '@/effect/services';
import { MockAuthServiceLayer } from '@/effect/utils/test-mocks';
import {
  runEffectWithLayer,
  expectEffectErrorWithLayer,
} from '@/effect/utils/test-utils';
import { AuthError } from '@/effect/errors/auth';

describe('AuthService - Effect-TS Layer/DI Pattern', () => {
  describe('signIn', () => {
    test('should sign in a user successfully', async () => {
      // Arrange - Create the program using Effect.gen
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signIn({
          email: 'test@example.com',
          password: 'password',
        });
      });

      // Act - Run with mock layer
      const result = await runEffectWithLayer(program, MockAuthServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result?.user).toBeDefined();
      expect(result?.session).toBeDefined();
      expect(result?.user?.email).toBe('test@example.com');
      expect(result?.session?.access_token).toBe('mock-access-token');
    });

    test('should handle sign in failure', async () => {
      // Arrange - Create a failing mock
      const failingAuthLayer = MockAuthServiceLayer({
        signIn: (_data: any) =>
          Effect.fail(AuthError.signInFailed('Invalid credentials')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signIn({
          email: 'invalid@example.com',
          password: 'wrong',
        });
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingAuthLayer);
      expect(error).toBeInstanceOf(AuthError);
    });

    test('should handle network errors', async () => {
      // Arrange
      const networkErrorLayer = MockAuthServiceLayer({
        signIn: (_data: any) =>
          Effect.fail(AuthError.networkError('Network unreachable')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signIn({
          email: 'test@example.com',
          password: 'password',
        });
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(
        program,
        networkErrorLayer,
      );
      expect(error.message).toContain('Network');
    });
  });

  describe('signUp', () => {
    test('should sign up a new user successfully', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signUp({
          email: 'newuser@example.com',
          password: 'password123',
          fullName: 'New User',
        });
      });

      // Act
      const result = await runEffectWithLayer(program, MockAuthServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result?.user?.id).toBe('mock-user-id');
      expect(result?.user?.email).toBe('test@example.com'); // Mock returns default user
    });

    test('should handle sign up with existing email', async () => {
      // Arrange
      const conflictLayer = MockAuthServiceLayer({
        signUp: (_data: any) =>
          Effect.fail(AuthError.signUpFailed('User already exists')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signUp({
          email: 'existing@example.com',
          password: 'password',
          fullName: 'Existing User',
        });
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, conflictLayer);
      expect(error).toBeInstanceOf(AuthError);
    });
  });

  describe('signOut', () => {
    test('should sign out user successfully', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signOut();
      });

      // Act & Assert - Should complete without error
      await expect(
        runEffectWithLayer(program, MockAuthServiceLayer()),
      ).resolves.toBeUndefined();
    });

    test('should handle sign out failure', async () => {
      // Arrange
      const failingLayer = MockAuthServiceLayer({
        signOut: () =>
          Effect.fail(AuthError.signOutFailed('Session expired')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.signOut();
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(AuthError);
    });
  });

  describe('getSession', () => {
    test('should get current session successfully', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.getSession();
      });

      // Act
      const result = await runEffectWithLayer(program, MockAuthServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result?.user).toBeDefined();
      expect(result?.session).toBeDefined();
    });

    test('should return null when no session exists', async () => {
      // Arrange - Override mock to return null
      const noSessionLayer = MockAuthServiceLayer({
        getSession: () => Effect.succeed(null as any),
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.getSession();
      });

      // Act
      const result = await runEffectWithLayer(program, noSessionLayer);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('resetPassword', () => {
    test('should send password reset email', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.resetPassword('user@example.com');
      });

      // Act & Assert - Should complete without error
      await expect(
        runEffectWithLayer(program, MockAuthServiceLayer()),
      ).resolves.toBeUndefined();
    });

    test('should handle reset password for non-existent email', async () => {
      // Arrange
      const failingLayer = MockAuthServiceLayer({
        resetPassword: (_email: string) =>
          Effect.fail(AuthError.resetPasswordFailed('User not found')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;
        return yield* auth.resetPassword('nonexistent@example.com');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(AuthError);
    });
  });

  describe('complex scenarios', () => {
    test('should handle multiple service calls in sequence', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const auth = yield* AuthService;

        // Sign in
        const session = yield* auth.signIn({
          email: 'test@example.com',
          password: 'password',
        });

        expect(session?.user).toBeDefined();

        // Get session (should return same session)
        const currentSession = yield* auth.getSession();
        expect(currentSession).toBeDefined();

        // Sign out
        yield* auth.signOut();

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(program, MockAuthServiceLayer());

      // Assert
      expect(result.success).toBe(true);
    });

    test('should handle error recovery with Effect.catchTag', async () => {
      // Arrange
      const failingLayer = MockAuthServiceLayer({
        signIn: () =>
          Effect.fail(AuthError.signInFailed('Invalid credentials')) as never,
      });

      const program = Effect.gen(function* () {
        const auth = yield* AuthService;

        // Try to sign in, but catch specific AuthError
        const result = yield* Effect.either(
          auth.signIn({
            email: 'invalid@example.com',
            password: 'wrong',
          }),
        );

        if (result._tag === 'Left') {
          // Recovery: Return a fallback value
          return { fallback: true, error: result.left.message };
        }

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(program, failingLayer);

      // Assert
      expect(result.fallback).toBe(true);
      expect(result.error).toBe('Invalid credentials');
    });
  });
});
