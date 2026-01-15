/**
 * Booking Error - Tagged Error for Booking Operations
 *
 * This file demonstrates Effect-TS tagged errors for booking-related operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Booking errors that can occur during booking operations
 */
export class BookingError extends Data.TaggedError('BookingError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  /**
   * Error when booking is not found
   */
  static notFound(bookingId?: string) {
    return new BookingError({
      message: bookingId
        ? `Booking not found: ${bookingId}`
        : 'Booking not found',
    });
  }

  /**
   * Error when seats are already reserved
   */
  static seatsNotAvailable(seats?: string[]) {
    return new BookingError({
      message: seats
        ? `Seats no longer available: ${seats.join(', ')}`
        : 'Selected seats are no longer available',
    });
  }

  /**
   * Error when showtime is not found
   */
  static showtimeNotFound(showtimeId: string) {
    return new BookingError({
      message: `Showtime not found: ${showtimeId}`,
    });
  }

  /**
   * Error when showtime has already started
   */
  static showtimeAlreadyStarted(
    message = 'Cannot book tickets for a show that has already started.',
  ) {
    return new BookingError({ message });
  }

  /**
   * Error for payment failures
   */
  static paymentFailed(message: string, cause?: unknown) {
    return new BookingError({
      message: `Payment failed: ${message}`,
      cause,
    });
  }

  /**
   * Error for cancellation issues
   */
  static cancellationFailed(message: string, cause?: unknown) {
    return new BookingError({
      message: `Cancellation failed: ${message}`,
      cause,
    });
  }

  /**
   * Error when booking is already cancelled
   */
  static alreadyCancelled(bookingId: string) {
    return new BookingError({
      message: `Booking is already cancelled: ${bookingId}`,
    });
  }

  /**
   * Error for network issues
   */
  static networkError(cause: unknown) {
    return new BookingError({
      message: 'Network error while processing booking',
      cause,
    });
  }

  /**
   * Error for timeout
   */
  static timeout(message = 'Booking operation timed out. Please try again.') {
    return new BookingError({ message });
  }

  /**
   * Error for invalid booking data
   */
  static invalidBookingData(message: string) {
    return new BookingError({
      message: `Invalid booking data: ${message}`,
    });
  }

  /**
   * Error when refund fails
   */
  static refundFailed(message: string, cause?: unknown) {
    return new BookingError({
      message: `Refund failed: ${message}`,
      cause,
    });
  }
}
