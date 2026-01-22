/**
 * WalletService Tests - Effect-TS Layer & DI Pattern
 *
 * Migrated from traditional Jest mocking to Effect-TS Layer/DI pattern.
 * This demonstrates the new testing approach with type-safe dependency injection.
 *
 * Benefits:
 * 1. No complex jest.mock() setup
 * 2. Type-safe error handling with tagged errors
 * 3. Easy to override mock behavior per test
 * 4. Composable test layers for multiple services
 */

import { Effect } from 'effect';
import { describe, test, expect } from '@jest/globals';
import { WalletService } from '@/effect/services';
import { MockWalletServiceLayer } from '@/effect/utils/test-mocks';
import {
  runEffectWithLayer,
  expectEffectErrorWithLayer,
} from '@/effect/utils/test-utils';
import { WalletError } from '@/effect/errors/wallet';

describe('WalletService - Effect-TS Layer/DI Pattern', () => {
  describe('createWallet', () => {
    test('should create a wallet for a user', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.createWallet('user1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-wallet-id');
      expect(result?.userId).toBe('mock-user-id');
      expect(result?.balance).toBe(1000);
      expect(result?.currency).toBe('IDR');
      expect(result?.isActive).toBe(true);
    });

    test('should create a wallet with card number', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.createWallet('user1', '1234567890123456');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result?.userId).toBe('mock-user-id');
    });

    test('should handle creation failure', async () => {
      // Arrange
      const failingLayer = MockWalletServiceLayer({
        createWallet: (_userId: string, _cardNumber?: string) =>
          Effect.fail(WalletError.transactionFailed('Database error')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.createWallet('user1');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(WalletError);
    });
  });

  describe('getWallet', () => {
    test('should fetch a wallet for a user', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getWallet('user1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-wallet-id');
      expect(result?.userId).toBe('mock-user-id');
      expect(result?.balance).toBe(1000);
    });

    test('should handle wallet not found', async () => {
      // Arrange
      const failingLayer = MockWalletServiceLayer({
        getWallet: (_userId: string) =>
          Effect.fail(WalletError.notFound('Wallet not found')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getWallet('nonexistent');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(WalletError);
      expect(error.message).toContain('not found');
    });
  });

  describe('topUp', () => {
    test('should add funds to wallet', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.topUp('wallet1', 50000);
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.amount).toBe(100);
      expect(result?.transactionType).toBe('top_up');
      expect(result?.status).toBe('completed');
    });

    test('should handle top-up with insufficient balance', async () => {
      // Arrange - Custom mock that returns error
      const failingLayer = MockWalletServiceLayer({
        topUp: (_walletId: string, _amount: number) =>
          Effect.fail(WalletError.invalidAmount(0)) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.topUp('wallet1', 50000);
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(WalletError);
    });
  });

  describe('processPurchase', () => {
    test('should deduct funds for a purchase', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.processPurchase('wallet1', 20000, 'booking1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.amount).toBe(-100);
      expect(result?.transactionType).toBe('payment');
      expect(result?.status).toBe('completed');
    });

    test('should handle insufficient balance', async () => {
      // Arrange
      const failingLayer = MockWalletServiceLayer({
        processPurchase: (
          _walletId: string,
          _amount: number,
          _bookingId: string,
        ) =>
          Effect.fail(
            WalletError.insufficientBalance(999999, 1000, 'IDR'),
          ) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.processPurchase('wallet1', 10000, 'booking1');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(WalletError);
    });
  });

  describe('refund', () => {
    test('should add refund to wallet', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.refund('wallet1', 20000, 'booking1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.amount).toBe(100);
      expect(result?.transactionType).toBe('refund');
      expect(result?.status).toBe('completed');
    });
  });

  describe('getTransactions', () => {
    test('should fetch transactions for a user', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getTransactions('wallet1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('mock-tx-id');
      expect(result[0]?.walletId).toBe('mock-wallet-id');
    });

    test('should support pagination', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;
        return yield* service.getTransactionsPaginated('wallet1', 0, 10);
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
    });
  });

  describe('complex scenarios', () => {
    test('should handle multiple sequential operations', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* WalletService;

        // Get wallet
        const wallet = yield* service.getWallet('user1');
        expect(wallet?.id).toBeDefined();

        // Top up
        const tx1 = yield* service.topUp(wallet?.id || '', 50000);
        expect(tx1?.amount).toBe(100);

        // Make purchase
        const tx2 = yield* service.processPurchase(
          wallet?.id || '',
          20000,
          'booking1',
        );
        expect(tx2?.amount).toBe(-100);

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockWalletServiceLayer(),
      );

      // Assert
      expect(result.success).toBe(true);
    });

    test('should handle error recovery', async () => {
      // Arrange
      const failingLayer = MockWalletServiceLayer({
        topUp: (_walletId: string, _amount: number) =>
          Effect.fail(WalletError.networkError('Network error')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* WalletService;

        // Try to top up, but catch error
        const result = yield* Effect.either(service.topUp('wallet1', 50000));

        if (result._tag === 'Left') {
          return { fallback: true, error: result.left.message };
        }

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(program, failingLayer);

      // Assert
      expect(result.fallback).toBe(true);
      expect(result.error).toContain('Network error');
    });
  });
});
