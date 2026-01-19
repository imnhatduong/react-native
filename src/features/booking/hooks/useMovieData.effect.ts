/**
 * useMovieData Effect - Wrapper Hook for Movie Data
 *
 * This hook wraps the Effect-based movie hooks to provide
 * genre filtering and infinite scroll functionality.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useMemo } from 'react';
import { GenreMovie, MovieStatus } from '../types/movie';
import {
  useMoviesByGenreInfiniteEffect,
  useMoviesInfiniteEffect,
} from './useMovies.effect';

interface UseMovieDataEffectParams {
  status: MovieStatus;
  genre?: string;
  enabled?: boolean;
}

/**
 * useMovieDataEffect - Wrapper hook for movie data with genre filtering
 *
 * This hook combines useMoviesInfiniteEffect and useMoviesByGenreInfiniteEffect
 * to provide a unified interface for fetching movies with optional genre filtering.
 *
 * @example
 * ```tsx
 * function HomeScreen() {
 *   const [activeGenre, setActiveGenre] = useState('all')
 *   const currentGenre = activeGenre === 'all' ? undefined : activeGenre
 *
 *   const nowPlaying = useMovieDataEffect({
 *     status: MovieStatus.NOW_PLAYING,
 *     genre: currentGenre
 *   })
 *
 *   return (
 *     <FlatList
 *       data={nowPlaying.movies}
 *       onEndReached={() => nowPlaying.hasNextPage && nowPlaying.fetchNextPage()}
 *       renderItem={({ item }) => <MovieCard movie={item} />}
 *     />
 *   )
 * }
 * ```
 */
export const useMovieDataEffect = ({
  status,
  genre,
  enabled = true,
}: UseMovieDataEffectParams) => {
  const isAllCategory = !genre;

  // Fetch all movies using Effect hooks
  const allMoviesQuery = useMoviesInfiniteEffect({
    status,
    enabled: enabled && isAllCategory,
  });

  // Fetch movies by genre using Effect hooks
  const genreMoviesQuery = useMoviesByGenreInfiniteEffect({
    genre: genre as GenreMovie,
    status,
    enabled: enabled && !isAllCategory,
  });

  // Select active query based on category
  const activeQuery = isAllCategory ? allMoviesQuery : genreMoviesQuery;

  // Process and memoize movies data
  const movies = useMemo(() => {
    if (!activeQuery.data?.pages) return [];

    const flatMovies = activeQuery.data.pages.flat();

    // Sort by rating for NOW_PLAYING, keep order for COMING_SOON
    if (status === MovieStatus.NOW_PLAYING) {
      return flatMovies
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10);
    }

    return flatMovies.slice(0, 10);
  }, [activeQuery.data, status]);

  return {
    movies,
    isLoading: activeQuery.isLoading,
    isFetchingNextPage: activeQuery.isFetchingNextPage,
    hasNextPage: activeQuery.hasNextPage,
    fetchNextPage: activeQuery.fetchNextPage,
    refetch: activeQuery.refetch,
    isRefetching: activeQuery.isRefetching,
  };
};
