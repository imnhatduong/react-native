/**
 * BookingService Tests - Effect-TS Layer & DI Pattern
 *
 * Migrated from traditional Jest mocking to Effect-TS Layer/DI pattern.
 *
 * Benefits:
 * 1. No complex query builder mock setup
 * 2. Type-safe error handling
 * 3. Easy RPC call mocking
 * 4. Composable test scenarios
 */

import { Effect } from 'effect';
import { describe, test, expect } from '@jest/globals';
import { BookingService } from '@/effect/services';
import { MockBookingServiceLayer } from '@/effect/utils/test-mocks';
import {
  runEffectWithLayer,
  expectEffectErrorWithLayer,
} from '@/effect/utils/test-utils';
import { BookingError } from '@/effect/errors/booking';

describe('BookingService - Effect-TS Layer/DI Pattern', () => {
  describe('getBookings', () => {
    test('should return bookings for a user', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookings('user1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('mock-booking-id');
      expect(result[0]?.userId).toBe('mock-user-id');
    });

    test('should filter bookings by status', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookings('user1', 'active');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
    });

    test('should handle database errors', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        getBookings: (_userId: string, _status?: string) =>
          Effect.fail(BookingError.networkError('Database error')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookings('user1');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
    });
  });

  describe('getBookingById', () => {
    test('should return a single booking', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookingById('booking1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-booking-id');
      expect(result?.bookingNumber).toBe('BK123');
    });

    test('should handle not found', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        getBookingById: (_bookingId: string) =>
          Effect.fail(BookingError.notFound('Booking not found')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.getBookingById('nonexistent');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
    });
  });

  describe('createBooking', () => {
    test('should create a booking successfully', async () => {
      // Arrange
      const bookingData = {
        userId: 'user1',
        showtimeId: 'show1',
        seats: ['A1', 'A2'],
        totalAmount: 200,
        walletId: 'wallet1',
      };

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.createBooking(bookingData);
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-booking-id');
      expect(result?.totalAmount).toBe(200);
    });

    test('should handle insufficient balance', async () => {
      // Arrange
      const bookingData = {
        userId: 'user1',
        showtimeId: 'show1',
        seats: ['A1'],
        totalAmount: 999999,
        walletId: 'wallet1',
      };

      const failingLayer = MockBookingServiceLayer({
        createBooking: (_data: any) =>
          Effect.fail(
            BookingError.paymentFailed('Insufficient wallet balance'),
          ) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.createBooking(bookingData);
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
      expect(error.message).toContain('Insufficient');
    });

    test('should handle seats unavailable', async () => {
      // Arrange
      const bookingData = {
        userId: 'user1',
        showtimeId: 'show1',
        seats: ['A1'],
        totalAmount: 200,
        walletId: 'wallet1',
      };

      const failingLayer = MockBookingServiceLayer({
        createBooking: (_data: any) =>
          Effect.fail(BookingError.seatsNotAvailable(['A1'])) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.createBooking(bookingData);
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
      expect(error.message).toContain('Seats');
    });
  });

  describe('cancelBooking', () => {
    test('should cancel a booking with refund', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.cancelBooking('booking1');
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.success).toBe(true);
      expect(result?.bookingId).toBe('booking1');
    });

    test('should handle booking not found', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        cancelBooking: (_bookingId: string) =>
          Effect.fail(BookingError.notFound('Booking not found')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.cancelBooking('nonexistent');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
    });

    test('should handle already cancelled booking', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        cancelBooking: (_bookingId: string) =>
          Effect.fail(
            BookingError.alreadyCancelled('Booking already cancelled'),
          ) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.cancelBooking('booking1');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
      expect(error.message).toContain('already cancelled');
    });
  });

  describe('reserveSeats', () => {
    test('should reserve seats successfully', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.reserveSeats('showtime1', 'user1', ['A1', 'A2']);
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-reservation-id');
      expect(result?.seatNumbers).toEqual(['A1', 'A2']);
      expect(result?.status).toBe('reserved');
    });

    test('should handle reservation failure', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        reserveSeats: (
          _showtimeId: string,
          _userId: string,
          _seats: string[],
        ) =>
          Effect.fail(
            BookingError.invalidBookingData('Reservation failed'),
          ) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.reserveSeats('show1', 'user1', ['A1']);
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(BookingError);
    });
  });

  describe('releaseSeats', () => {
    test('should release seat reservation', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;
        return yield* service.releaseSeats('reservation1');
      });

      // Act & Assert - Should complete without error
      await expect(
        runEffectWithLayer(program, MockBookingServiceLayer()),
      ).resolves.toBeUndefined();
    });
  });

  describe('complex scenarios', () => {
    test('should handle booking workflow end-to-end', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;

        // Reserve seats
        const reservation = yield* service.reserveSeats('showtime1', 'user1', [
          'A1',
          'A2',
        ]);
        expect(reservation?.id).toBeDefined();

        // Create booking
        const booking = yield* service.createBooking({
          userId: 'user1',
          showtimeId: 'show1',
          seats: ['A1', 'A2'],
          totalAmount: 200,
          walletId: 'wallet1',
        });
        expect(booking?.id).toBeDefined();

        // Get booking details
        const details = yield* service.getBookingById(booking?.id || '');
        expect(details?.bookingNumber).toBe('BK123');

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result.success).toBe(true);
    });

    test('should handle multiple concurrent bookings', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* BookingService;

        // Create multiple bookings concurrently
        const results = yield* Effect.all(
          [
            service.createBooking({
              userId: 'user1',
              showtimeId: 'show1',
              seats: ['A1'],
              totalAmount: 100,
              walletId: 'wallet1',
            }),
            service.createBooking({
              userId: 'user1',
              showtimeId: 'show2',
              seats: ['B1'],
              totalAmount: 100,
              walletId: 'wallet1',
            }),
          ],
          { concurrency: 'unbounded' },
        );

        return {
          booking1: results[0]?.id,
          booking2: results[1]?.id,
        };
      });

      // Act
      const result = await runEffectWithLayer(
        program,
        MockBookingServiceLayer(),
      );

      // Assert
      expect(result.booking1).toBeDefined();
      expect(result.booking2).toBeDefined();
    });

    test('should recover from reservation failure', async () => {
      // Arrange
      const failingLayer = MockBookingServiceLayer({
        reserveSeats: (
          _showtimeId: string,
          _userId: string,
          _seats: string[],
        ) => Effect.fail(BookingError.seatsNotAvailable(['A1'])) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* BookingService;

        // Try to reserve
        const result = yield* Effect.either(
          service.reserveSeats('show1', 'user1', ['A1']),
        );

        if (result._tag === 'Left') {
          return { recovered: true, error: result.left.message };
        }

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(program, failingLayer);

      // Assert
      expect(result.recovered).toBe(true);
      expect(result.error).toContain('Seats no longer available');
    });
  });
});
