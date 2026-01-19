/**
 * Movie Error - Tagged Error for Movie Operations
 *
 * This file provides Effect-TS tagged errors for movie-related operations
 *
 * @see https://effect.website/docs/error-management/yieldable-errors
 */

import { Data } from 'effect';

/**
 * Movie errors that can occur during movie operations
 */
export class MovieError extends Data.TaggedError('MovieError')<{
  readonly message: string;
  readonly cause?: unknown;
}> {
  /**
   * Error when movie is not found
   */
  static notFound(movieId?: string) {
    return new MovieError({
      message: movieId ? `Movie not found: ${movieId}` : 'Movie not found',
    });
  }

  /**
   * Error when showtime is not found
   */
  static showtimeNotFound(showtimeId?: string) {
    return new MovieError({
      message: showtimeId
        ? `Showtime not found: ${showtimeId}`
        : 'Showtime not found',
    });
  }

  /**
   * Error when movie failed to load
   */
  static loadFailed(message: string, cause?: unknown) {
    return new MovieError({
      message: `Failed to load movie: ${message}`,
      cause,
    });
  }

  /**
   * Error when search failed
   */
  static searchFailed(message: string, cause?: unknown) {
    return new MovieError({
      message: `Movie search failed: ${message}`,
      cause,
    });
  }

  /**
   * Error for network issues
   */
  static networkError(cause: unknown) {
    return new MovieError({
      message: 'Network error while fetching movie data',
      cause,
    });
  }

  /**
   * Error for timeout
   */
  static timeout(message = 'Movie operation timed out. Please try again.') {
    return new MovieError({ message });
  }

  /**
   * Error when no movies found
   */
  static listEmpty(message = 'No movies found matching your criteria.') {
    return new MovieError({ message });
  }

  /**
   * Error when pagination fails
   */
  static paginationFailed(message: string, cause?: unknown) {
    return new MovieError({
      message: `Pagination failed: ${message}`,
      cause,
    });
  }

  /**
   * Error when genre filter fails
   */
  static genreFilterFailed(genre: string, cause?: unknown) {
    return new MovieError({
      message: `Failed to filter movies by genre: ${genre}`,
      cause,
    });
  }

  /**
   * Error when showtimes are not available
   */
  static noShowtimesAvailable(movieId: string, date?: string) {
    return new MovieError({
      message: date
        ? `No showtimes available for movie ${movieId} on ${date}`
        : `No showtimes available for movie ${movieId}`,
    });
  }

  /**
   * Error when showtime has expired
   */
  static showtimeExpired(showtimeId: string) {
    return new MovieError({
      message: `Showtime has expired: ${showtimeId}`,
    });
  }

  /**
   * Error when showtime already started
   */
  static showtimeAlreadyStarted(showtimeId: string) {
    return new MovieError({
      message: `Showtime already started: ${showtimeId}`,
    });
  }
}
