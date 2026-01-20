/**
 * Movie Layer Implementation
 *
 * This layer wraps the existing MoviesServiceEffect to enable dependency injection.
 * The original MoviesServiceEffect class remains unchanged and can still be used directly.
 */

import { MoviesServiceEffect } from '@/features/booking/services/movies.effect';
import type { GenreMovie, MovieStatus } from '@/features/booking/types/movie';
import { Effect, Layer } from 'effect';
import { MovieService } from '../services';

export const MovieServiceLive = Layer.effect(
  MovieService,
  Effect.gen(function* () {
    return {
      getMovies: (status?: MovieStatus) =>
        MoviesServiceEffect.getMovies(status),
      getMoviesWithResilience: (status?: MovieStatus) =>
        MoviesServiceEffect.getMoviesWithResilience(status),
      getMovieById: (movieId: string) =>
        MoviesServiceEffect.getMovieById(movieId),
      getMovieByIdWithResilience: (movieId: string) =>
        MoviesServiceEffect.getMovieByIdWithResilience(movieId),
      searchMoviesPaginated: (
        query: string,
        page?: number,
        pageSize?: number,
      ) => MoviesServiceEffect.searchMoviesPaginated(query, page, pageSize),
      searchMoviesPaginatedWithResilience: (
        query: string,
        page?: number,
        pageSize?: number,
      ) =>
        MoviesServiceEffect.searchMoviesPaginatedWithResilience(
          query,
          page,
          pageSize,
        ),
      getMoviesByGenre: (genre: GenreMovie) =>
        MoviesServiceEffect.getMoviesByGenre(genre),
      getMoviesByGenreWithResilience: (genre: GenreMovie) =>
        MoviesServiceEffect.getMoviesByGenreWithResilience(genre),
      getMoviesByGenrePaginated: (
        genre: GenreMovie,
        status?: MovieStatus,
        page?: number,
        pageSize?: number,
      ) =>
        MoviesServiceEffect.getMoviesByGenrePaginated(
          genre,
          status,
          page,
          pageSize,
        ),
      getMoviesByGenrePaginatedWithResilience: (
        genre: GenreMovie,
        status?: MovieStatus,
        page?: number,
        pageSize?: number,
      ) =>
        MoviesServiceEffect.getMoviesByGenrePaginatedWithResilience(
          genre,
          status,
          page,
          pageSize,
        ),
      getShowtimes: (movieId: string, date: string) =>
        MoviesServiceEffect.getShowtimes(movieId, date),
      getShowtimesWithResilience: (movieId: string, date: string) =>
        MoviesServiceEffect.getShowtimesWithResilience(movieId, date),
      getShowtimeById: (showtimeId: string) =>
        MoviesServiceEffect.getShowtimeById(showtimeId),
      getShowtimeByIdWithResilience: (showtimeId: string) =>
        MoviesServiceEffect.getShowtimeByIdWithResilience(showtimeId),
      getMoviesPaginated: (
        status?: MovieStatus,
        page?: number,
        pageSize?: number,
      ) =>
        MoviesServiceEffect.getMoviesPaginated(status, page, pageSize),
      getMoviesPaginatedWithResilience: (
        status?: MovieStatus,
        page?: number,
        pageSize?: number,
      ) =>
        MoviesServiceEffect.getMoviesPaginatedWithResilience(
          status,
          page,
          pageSize,
        ),
    } as const;
  }),
);
