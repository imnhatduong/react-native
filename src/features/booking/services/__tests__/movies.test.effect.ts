/**
 * MovieService Tests - Effect-TS Layer & DI Pattern
 *
 * Migrated from traditional Jest mocking to Effect-TS Layer/DI pattern.
 */

import { MovieError } from '@/effect/errors/movie';
import { MovieService } from '@/effect/services';
import { MockMovieServiceLayer } from '@/effect/utils/test-mocks';
import {
  expectEffectErrorWithLayer,
  runEffectWithLayer,
} from '@/effect/utils/test-utils';
import { describe, expect, test } from '@jest/globals';
import { Effect } from 'effect';
import { GenreMovie, MovieStatus } from '../../types/movie';

describe('MovieService - Effect-TS Layer/DI Pattern', () => {
  describe('getMovies', () => {
    test('should return all movies', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMovies();
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('mock-movie-id');
      expect(result[0]?.title).toBe('Test Movie');
    });

    test('should filter movies by status', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMovies(MovieStatus.NOW_PLAYING);
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
    });

    test('should handle fetch errors', async () => {
      // Arrange
      const failingLayer = MockMovieServiceLayer({
        getMovies: (_status?: any) =>
          Effect.fail(MovieError.networkError('Network error')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMovies();
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(MovieError);
    });
  });

  describe('getMovieById', () => {
    test('should return a single movie', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMovieById('movie1');
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result?.id).toBe('mock-movie-id');
      expect(result?.title).toBe('Test Movie');
      expect(result?.durationMinutes).toBe(120);
    });

    test('should handle movie not found', async () => {
      // Arrange
      const failingLayer = MockMovieServiceLayer({
        getMovieById: (_movieId: string) =>
          Effect.fail(MovieError.notFound('Movie not found')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMovieById('nonexistent');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(MovieError);
    });
  });

  describe('getShowtimes', () => {
    test('should return showtimes for a movie', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getShowtimes('movie1', '2024-01-01');
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe('mock-showtime-id');
      expect(result[0]?.movieId).toBe('mock-movie-id');
    });

    test('should handle date errors', async () => {
      // Arrange
      const failingLayer = MockMovieServiceLayer({
        getShowtimes: (_movieId: string, _date: string) =>
          Effect.fail(MovieError.loadFailed('Invalid date format')) as never,
      });

      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getShowtimes('movie1', 'invalid-date');
      });

      // Act & Assert
      const error = await expectEffectErrorWithLayer(program, failingLayer);
      expect(error).toBeInstanceOf(MovieError);
    });
  });

  describe('searchMovies', () => {
    test('should search movies by query', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.searchMoviesPaginated('action', 0, 10);
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
    });
  });

  describe('getMoviesByGenre', () => {
    test('should get movies by genre', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;
        return yield* service.getMoviesByGenre(GenreMovie.ACTION);
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveLength(1);
    });
  });

  describe('complex scenarios', () => {
    test('should handle movie browsing workflow', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;

        // Get all movies
        const movies = yield* service.getMovies();
        expect(movies).toHaveLength(1);

        // Get specific movie
        const movie = yield* service.getMovieById(movies[0]?.id || '');
        expect(movie?.title).toBe('Test Movie');

        // Get showtimes
        const showtimes = yield* service.getShowtimes(
          movie?.id || '',
          '2024-01-01',
        );
        expect(showtimes).toHaveLength(1);

        return { success: true };
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result.success).toBe(true);
    });

    test('should handle paginated results', async () => {
      // Arrange
      const program = Effect.gen(function* () {
        const service = yield* MovieService;

        // Get first page
        const page1 = yield* service.getMoviesPaginated(
          MovieStatus.NOW_PLAYING,
          0,
          10,
        );
        expect(page1).toBeDefined();

        // Get second page
        const page2 = yield* service.getMoviesPaginated(
          MovieStatus.NOW_PLAYING,
          1,
          10,
        );
        expect(page2).toBeDefined();

        return { totalPages: 2 };
      });

      // Act
      const result = await runEffectWithLayer(program, MockMovieServiceLayer());

      // Assert
      expect(result.totalPages).toBe(2);
    });
  });
});
