/**
 * Ticket Error - Tagged Error for Ticket Operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Ticket errors that can occur during ticket operations
 */
export class TicketError extends Data.TaggedError('TicketError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  // Ticket Retrieval Errors
  static notFound(message = 'Ticket not found') {
    return new TicketError({ message });
  }

  static loadFailed(message = 'Failed to load ticket', cause?: unknown) {
    return new TicketError({ message, cause });
  }

  static listEmpty(message = 'No tickets found') {
    return new TicketError({ message });
  }

  static networkError(
    message = 'Network error while fetching tickets',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static serverError(
    message = 'Server error while fetching tickets',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static expirationCheckFailed(
    message = 'Failed to check ticket expiration',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static paginationFailed(
    message = 'Failed to paginate tickets',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  // Ticket Validation Errors
  static invalidFormat(message = 'Invalid ticket format') {
    return new TicketError({ message });
  }

  static alreadyUsed(message = 'Ticket has already been used') {
    return new TicketError({ message });
  }

  static expired(message = 'Ticket has expired') {
    return new TicketError({ message });
  }

  static cancelled(message = 'Ticket has been cancelled') {
    return new TicketError({ message });
  }

  static fraudAttempt(message = 'Potential ticket fraud detected') {
    return new TicketError({ message });
  }

  static validationFailed(
    message = 'Ticket validation failed',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static qrCodeInvalid(message = 'Invalid QR code format') {
    return new TicketError({ message });
  }

  static doubleScanned(message = 'Ticket has been scanned multiple times') {
    return new TicketError({ message });
  }

  // Ticket Expiration Errors
  static expirationUpdateFailed(
    message = 'Failed to update ticket expiration',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static expirationScheduleFailed(
    message = 'Failed to schedule expiration check',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static expirationNotificationFailed(
    message = 'Failed to send expiration notification',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  // Ticket Usage Errors
  static usageFailed(message = 'Failed to use ticket', cause?: unknown) {
    return new TicketError({ message, cause });
  }

  static scanFailed(message = 'Failed to scan ticket', cause?: unknown) {
    return new TicketError({ message, cause });
  }

  static updateFailed(
    message = 'Failed to update ticket status',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static deleteFailed(message = 'Failed to delete ticket', cause?: unknown) {
    return new TicketError({ message, cause });
  }

  static permissionDenied(
    message = 'Permission denied for this ticket operation',
  ) {
    return new TicketError({ message });
  }

  // Ticket Display Errors
  static qrGenerationFailed(
    message = 'Failed to generate QR code',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static qrDisplayFailed(
    message = 'Failed to display QR code',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static detailLoadFailed(
    message = 'Failed to load ticket details',
    cause?: unknown,
  ) {
    return new TicketError({ message, cause });
  }

  static renderError(message = 'Failed to render ticket', cause?: unknown) {
    return new TicketError({ message, cause });
  }

  // Timeout Errors
  static timeout(message = 'Ticket operation timed out') {
    return new TicketError({ message });
  }
}
