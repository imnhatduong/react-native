/**
 * Movie Hooks - Effect-TS Implementation
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Effect } from 'effect';

// Constants
import { API_CONFIG, PAGINATION, queryKeys } from '@/constants';

// Service
import { moviesServiceEffect } from '@/features/booking/services/movies.effect';

// Types
import { GenreMovie, MovieStatus } from '../types/movie';

interface UseMoviesOptions {
  status?: MovieStatus;
  enabled?: boolean;
}

interface UseMoviesByGenreOptions extends UseMoviesOptions {
  genre: GenreMovie;
}

interface UseSearchMoviesInfiniteOptions extends UseMoviesOptions {
  searchQuery?: string;
}

/**
 * Get movies (Effect version)
 *
 * @example
 * ```tsx
 * function MovieList() {
 *   const { data: movies, isLoading, error } = useMoviesEffect({ status: MovieStatus.NOW_PLAYING })
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <MovieGrid movies={movies} />
 * }
 * ```
 */
export const useMoviesEffect = (options: UseMoviesOptions = {}) => {
  const { status, enabled = true } = options;

  return useQuery({
    queryKey: queryKeys.movies.list({ status }),
    queryFn: () =>
      Effect.runPromise(moviesServiceEffect.getMoviesWithResilience(status)),
    enabled,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
    gcTime: API_CONFIG.SEAT_RESERVATION_TIMEOUT,
  });
};

/**
 * Get infinite movies (Effect version)
 *
 * @example
 * ```tsx
 * function InfiniteMovies() {
 *   const { data, fetchNextPage, hasNextPage } = useMoviesInfiniteEffect()
 *
 *   return (
 *     <FlatList
 *       data={data.pages.flat()}
 *       onEndReached={() => hasNextPage && fetchNextPage()}
 *       renderItem={({ item }) => <MovieCard movie={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useMoviesInfiniteEffect = (options: UseMoviesOptions = {}) => {
  const { status, enabled = true } = options;

  return useInfiniteQuery({
    queryKey: queryKeys.movies.infinite({ status }),
    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) =>
      Effect.runPromise(
        moviesServiceEffect.getMoviesPaginatedWithResilience(
          status,
          pageParam,
          PAGINATION.PAGE_LIMIT,
        ),
      ),
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGINATION.PAGE_LIMIT) return undefined;
      return allPages.length;
    },
    initialPageParam: PAGINATION.PAGE_OFFSET,
    enabled,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get movie by ID (Effect version)
 *
 * @example
 * ```tsx
 * function MovieDetail({ movieId }) {
 *   const { data: movie, isLoading, error } = useMovieEffect(movieId)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <MovieDetail movie={movie} />
 * }
 * ```
 */
export const useMovieEffect = (id: string) => {
  return useQuery({
    queryKey: queryKeys.movies.detail(id),
    queryFn: () =>
      Effect.runPromise(moviesServiceEffect.getMovieByIdWithResilience(id)),
    enabled: !!id,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Search movies with infinite scroll (Effect version)
 *
 * @example
 * ```tsx
 * function MovieSearch() {
 *   const [searchQuery, setSearchQuery] = useState('')
 *   const { movies, isLoading, fetchNextPage, hasNextPage } = useSearchMoviesInfiniteEffect({
 *     searchQuery
 *   })
 *
 *   return (
 *     <View>
 *       <TextInput value={searchQuery} onChangeText={setSearchQuery} />
 *       <FlatList
 *         data={movies}
 *         onEndReached={() => hasNextPage && fetchNextPage()}
 *         renderItem={({ item }) => <MovieCard movie={item} />}
 *       />
 *     </View>
 *   )
 * }
 * ```
 */
export const useSearchMoviesInfiniteEffect = (
  options: UseSearchMoviesInfiniteOptions = {},
) => {
  const { searchQuery, status, enabled = true } = options;

  const isSearching = Boolean(searchQuery && searchQuery.trim().length > 0);

  const infiniteQuery = useInfiniteQuery({
    queryKey: isSearching
      ? queryKeys.movies.searchInfinite(searchQuery!)
      : queryKeys.movies.infinite({ status }),

    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) => {
      if (isSearching) {
        // Search with pagination
        return Effect.runPromise(
          moviesServiceEffect.searchMoviesPaginatedWithResilience(
            searchQuery!,
            pageParam,
            PAGINATION.PAGE_LIMIT,
          ),
        );
      }

      // Regular browse with pagination
      return Effect.runPromise(
        moviesServiceEffect.getMoviesPaginatedWithResilience(
          status,
          pageParam,
          PAGINATION.PAGE_LIMIT,
        ),
      );
    },

    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGINATION.PAGE_LIMIT) return undefined;
      return allPages.length;
    },

    initialPageParam: PAGINATION.PAGE_OFFSET,
    enabled,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });

  // Transform the data to a flat array
  const movies = infiniteQuery.data?.pages.flat() ?? [];

  return {
    ...infiniteQuery,
    movies,
  };
};

/**
 * Get movies by genre (Effect version)
 *
 * @example
 * ```tsx
 * function GenreMovies({ genre }) {
 *   const { data: movies, isLoading, error } = useMoviesByGenreEffect(genre)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <MovieGrid movies={movies} />
 * }
 * ```
 */
export const useMoviesByGenreEffect = (genre: GenreMovie) => {
  return useQuery({
    queryKey: queryKeys.movies.list({ genre }),
    queryFn: () =>
      Effect.runPromise(moviesServiceEffect.getMoviesByGenreWithResilience(genre)),
    enabled: genre !== 'all' && genre.length > 0,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get movies by genre with infinite scroll (Effect version)
 *
 * @example
 * ```tsx
 * function GenreMoviesInfinite({ genre, status }) {
 *   const { data, fetchNextPage, hasNextPage } = useMoviesByGenreInfiniteEffect({
 *     genre,
 *     status: MovieStatus.NOW_PLAYING
 *   })
 *
 *   return (
 *     <FlatList
 *       data={data.pages.flat()}
 *       onEndReached={() => hasNextPage && fetchNextPage()}
 *       renderItem={({ item }) => <MovieCard movie={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useMoviesByGenreInfiniteEffect = (
  options: UseMoviesByGenreOptions,
) => {
  const { genre, status, enabled = true } = options;

  return useInfiniteQuery({
    queryKey: queryKeys.movies.infinite({ genre, status }),
    queryFn: ({ pageParam = PAGINATION.PAGE_OFFSET }) =>
      Effect.runPromise(
        moviesServiceEffect.getMoviesByGenrePaginatedWithResilience(
          genre,
          status,
          pageParam,
          PAGINATION.PAGE_LIMIT,
        ),
      ),
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.length < PAGINATION.PAGE_LIMIT) return undefined;
      return allPages.length;
    },
    initialPageParam: PAGINATION.PAGE_OFFSET,
    enabled: enabled && genre.length > 0,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get showtimes for a movie (Effect version)
 *
 * @example
 * ```tsx
 * function MovieShowtimes({ movieId, date }) {
 *   const { data: showtimes, isLoading, error } = useShowtimesEffect(movieId, date)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <ShowtimeList showtimes={showtimes} />
 * }
 * ```
 */
export const useShowtimesEffect = (movieId: string, date: string) => {
  return useQuery({
    queryKey: queryKeys.showtimes.list(movieId, date),
    queryFn: () =>
      Effect.runPromise(moviesServiceEffect.getShowtimesWithResilience(movieId, date)),
    enabled: !!movieId && !!date,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};

/**
 * Get showtime by ID (Effect version)
 *
 * @example
 * ```tsx
 * function ShowtimeDetail({ showtimeId }) {
 *   const { data: showtime, isLoading, error } = useShowtimeEffect(showtimeId)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <ShowtimeDetail showtime={showtime} />
 * }
 * ```
 */
export const useShowtimeByIdEffect = (showtimeId: string) => {
  return useQuery({
    queryKey: queryKeys.showtimes.detail(showtimeId),
    queryFn: () =>
      Effect.runPromise(
        moviesServiceEffect.getShowtimeByIdWithResilience(showtimeId),
      ),
    enabled: !!showtimeId,
    staleTime: API_CONFIG.QUERY_STALE_TIME,
  });
};
