/**
 * Movies Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of movie operations with:
 * - Type-safe error handling using MovieError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Movie search and filtering
 * - Showtime management
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Types
import { Showtime, ShowtimeStatus } from '@/features/booking/types/cinema';
import { GenreMovie, Movie, MovieStatus } from '@/features/booking/types/movie';

// Utils
import { keysToCamel } from '@/utils/convert';

// Constants
import { PAGINATION } from '@/constants';

// Supabase
import { supabase } from '@/services/supabase/client';

// Error
import { MovieError } from '@/effect/errors';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Movies Service - Effect-based implementation
 */
export class MoviesServiceEffect {
  /**
   * Get movies with optional status filter
   */
  static getMovies(status?: MovieStatus) {
    return Effect.gen(function* () {
      let query = supabase
        .from('movies')
        .select('*')
        .order('release_date', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      } else {
        query = query.in('status', [
          MovieStatus.NOW_PLAYING,
          MovieStatus.COMING_SOON,
        ]);
      }

      const { data, error } = yield* Effect.tryPromise({
        try: async () => await query,
        catch: error => MovieError.networkError(error),
      });

      if (error) {
        return yield* MovieError.networkError(error);
      }

      if (!data || data.length === 0) {
        return [] as Movie[];
      }

      return keysToCamel(data) as Movie[];
    });
  }

  /**
   * Get movies with resilience
   */
  static getMoviesWithResilience(status?: MovieStatus) {
    return pipe(
      MoviesServiceEffect.getMovies(status),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => MovieError.timeout('Fetching movies timed out')),
    );
  }

  /**
   * Get movie by ID
   */
  static getMovieById(movieId: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('movies')
            .select('*')
            .eq('id', movieId)
            .single();

          return result;
        },
        catch: error => MovieError.networkError(error),
      });

      if (error) {
        if (error.code === 'PGRST116') {
          return yield* MovieError.notFound(movieId);
        }
        return yield* MovieError.networkError(error);
      }

      return keysToCamel(data) as Movie;
    });
  }

  /**
   * Get movie by ID with resilience
   */
  static getMovieByIdWithResilience(movieId: string) {
    return pipe(
      MoviesServiceEffect.getMovieById(movieId),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        MovieError.timeout('Fetching movie details timed out'),
      ),
    );
  }

  /**
   * Search movies with pagination
   */
  static searchMoviesPaginated(
    query: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('movies')
            .select('*')
            .ilike('title', `%${query}%`)
            .in('status', [MovieStatus.NOW_PLAYING, MovieStatus.COMING_SOON])
            .order('release_date', { ascending: false })
            .range(page * limit, (page + 1) * limit - 1);

          return result;
        },
        catch: error =>
          MovieError.searchFailed('Search operation failed', error),
      });

      if (error) {
        return yield* MovieError.searchFailed(error.message, error);
      }

      if (!data || data.length === 0) {
        return [] as Movie[];
      }

      return keysToCamel(data) as Movie[];
    });
  }

  /**
   * Search movies with resilience
   */
  static searchMoviesPaginatedWithResilience(
    query: string,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return pipe(
      MoviesServiceEffect.searchMoviesPaginated(query, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => MovieError.timeout('Movie search timed out')),
    );
  }

  /**
   * Get movies by genre
   */
  static getMoviesByGenre(genre: GenreMovie) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('movies')
            .select('*')
            .contains('genre', [genre])
            .in('status', [MovieStatus.NOW_PLAYING, MovieStatus.COMING_SOON]);

          return result;
        },
        catch: error => MovieError.genreFilterFailed(genre, error),
      });

      if (error) {
        return yield* MovieError.genreFilterFailed(genre, error);
      }

      if (!data || data.length === 0) {
        return [] as Movie[];
      }

      return keysToCamel(data) as Movie[];
    });
  }

  /**
   * Get movies by genre with resilience
   */
  static getMoviesByGenreWithResilience(genre: GenreMovie) {
    return pipe(
      MoviesServiceEffect.getMoviesByGenre(genre),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        MovieError.timeout('Fetching movies by genre timed out'),
      ),
    );
  }

  /**
   * Get movies by genre with pagination
   */
  static getMoviesByGenrePaginated(
    genre: GenreMovie,
    status?: MovieStatus,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return Effect.gen(function* () {
      let query = supabase
        .from('movies')
        .select('*')
        .contains('genre', [genre])
        .order('release_date', { ascending: false })
        .range(page * limit, (page + 1) * limit - 1);

      if (status) {
        query = query.eq('status', status);
      } else {
        query = query.in('status', [
          MovieStatus.NOW_PLAYING,
          MovieStatus.COMING_SOON,
        ]);
      }

      const { data, error } = yield* Effect.tryPromise({
        try: async () => await query,
        catch: error => MovieError.genreFilterFailed(genre, error),
      });

      if (error) {
        return yield* MovieError.genreFilterFailed(genre, error);
      }

      if (!data || data.length === 0) {
        return [] as Movie[];
      }

      return keysToCamel(data) as Movie[];
    });
  }

  /**
   * Get movies by genre with pagination and resilience
   */
  static getMoviesByGenrePaginatedWithResilience(
    genre: GenreMovie,
    status?: MovieStatus,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return pipe(
      MoviesServiceEffect.getMoviesByGenrePaginated(genre, status, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        MovieError.timeout('Fetching movies by genre timed out'),
      ),
    );
  }

  /**
   * Get showtimes for a movie
   *
   * Returns empty array if no showtimes available (matches old service behavior)
   */
  static getShowtimes(movieId: string, date: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('showtimes')
            .select('*, cinema_hall:cinema_halls(*, cinema:cinemas(*))')
            .eq('movie_id', movieId)
            .eq('show_date', date)
            .eq('status', ShowtimeStatus.ACTIVE)
            .order('show_time', { ascending: true });

          return result;
        },
        catch: error =>
          MovieError.loadFailed('Failed to load showtimes', error),
      });

      if (error) {
        return yield* MovieError.loadFailed('Failed to load showtimes', error);
      }

      // Return empty array instead of throwing error (matches old service behavior)
      if (!data || data.length === 0) {
        return [] as Showtime[];
      }

      return keysToCamel(data) as Showtime[];
    });
  }

  /**
   * Get showtimes with resilience
   */
  static getShowtimesWithResilience(movieId: string, date: string) {
    return pipe(
      MoviesServiceEffect.getShowtimes(movieId, date),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => MovieError.timeout('Fetching showtimes timed out')),
    );
  }

  /**
   * Get showtime by ID
   */
  static getShowtimeById(showtimeId: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('showtimes')
            .select(
              '*, cinema_hall:cinema_halls(*, cinema:cinemas(*)), movie:movies(*)',
            )
            .eq('id', showtimeId)
            .single();

          return result;
        },
        catch: error => MovieError.networkError(error),
      });

      if (error) {
        if (error.code === 'PGRST116') {
          return yield* MovieError.showtimeNotFound(showtimeId);
        }
        return yield* MovieError.networkError(error);
      }

      return keysToCamel(data) as Showtime;
    });
  }

  /**
   * Get showtime by ID with resilience
   */
  static getShowtimeByIdWithResilience(showtimeId: string) {
    return pipe(
      MoviesServiceEffect.getShowtimeById(showtimeId),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        MovieError.timeout('Fetching showtime details timed out'),
      ),
    );
  }

  /**
   * Get paginated movies
   */
  static getMoviesPaginated(
    status?: MovieStatus,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return Effect.gen(function* () {
      let query = supabase
        .from('movies')
        .select('*')
        .order('release_date', { ascending: false })
        .range(page * limit, (page + 1) * limit - 1);

      if (status) {
        query = query.eq('status', status);
      } else {
        query = query.in('status', [
          MovieStatus.NOW_PLAYING,
          MovieStatus.COMING_SOON,
        ]);
      }

      const { data, error } = yield* Effect.tryPromise({
        try: async () => await query,
        catch: error => MovieError.networkError(error),
      });

      if (error) {
        return yield* MovieError.networkError(error);
      }

      if (!data || data.length === 0) {
        return [] as Movie[];
      }

      return keysToCamel(data) as Movie[];
    });
  }

  /**
   * Get paginated movies with resilience
   */
  static getMoviesPaginatedWithResilience(
    status?: MovieStatus,
    page = PAGINATION.PAGE_OFFSET,
    limit = PAGINATION.PAGE_LIMIT,
  ) {
    return pipe(
      MoviesServiceEffect.getMoviesPaginated(status, page, limit),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => MovieError.timeout('Fetching movies timed out')),
    );
  }
}

/**
 * Export singleton instance
 */
export const moviesServiceEffect = MoviesServiceEffect;
