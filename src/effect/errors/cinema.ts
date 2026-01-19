/**
 * Cinema Error - Tagged Error for Cinema Operations
 *
 * This file provides Effect-TS tagged errors for cinema-related operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Cinema errors that can occur during cinema operations
 */
export class CinemaError extends Data.TaggedError('CinemaError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  /**
   * Error when cinema is not found
   */
  static notFound(cinemaId?: string) {
    return new CinemaError({
      message: cinemaId
        ? `Cinema not found: ${cinemaId}`
        : 'Cinema not found',
    });
  }

  /**
   * Error when cinema hall is not found
   */
  static hallNotFound(hallId?: string) {
    return new CinemaError({
      message: hallId ? `Cinema hall not found: ${hallId}` : 'Cinema hall not found',
    });
  }

  /**
   * Error when cinema failed to load
   */
  static loadFailed(message: string, cause?: unknown) {
    return new CinemaError({
      message: `Failed to load cinema: ${message}`,
      cause,
    });
  }

  /**
   * Error when city filter fails
   */
  static cityFilterFailed(city: string, cause?: unknown) {
    return new CinemaError({
      message: `Failed to filter cinemas by city: ${city}`,
      cause,
    });
  }

  /**
   * Error for network issues
   */
  static networkError(cause: unknown) {
    return new CinemaError({
      message: 'Network error while fetching cinema data',
      cause,
    });
  }

  /**
   * Error for timeout
   */
  static timeout(message = 'Cinema operation timed out. Please try again.') {
    return new CinemaError({ message });
  }

  /**
   * Error when no cinemas found
   */
  static listEmpty(message = 'No cinemas found matching your criteria.') {
    return new CinemaError({ message });
  }

  /**
   * Error when no active cinemas available
   */
  static noActiveCinemas() {
    return new CinemaError({
      message: 'No active cinemas available at the moment.',
    });
  }

  /**
   * Error when cinema is inactive
   */
  static cinemaInactive(cinemaId: string) {
    return new CinemaError({
      message: `Cinema is currently inactive: ${cinemaId}`,
    });
  }

  /**
   * Error when fetching cinemas by city fails
   */
  static fetchByCityFailed(city: string, cause?: unknown) {
    return new CinemaError({
      message: `Failed to fetch cinemas in ${city}`,
      cause,
    });
  }

  /**
   * Error when cinema halls cannot be loaded
   */
  static hallsLoadFailed(cinemaId: string, cause?: unknown) {
    return new CinemaError({
      message: `Failed to load cinema halls for: ${cinemaId}`,
      cause,
    });
  }
}
