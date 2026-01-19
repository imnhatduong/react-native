/**
 * Showtime Hooks - Effect-TS Implementation
 *
 * These hooks use Effect-TS for type-safe error handling with React Query.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { useQuery } from '@tanstack/react-query';
import { Effect } from 'effect';

// Constants
import { API_CONFIG, queryKeys } from '@/constants';

// Service
import { moviesServiceEffect } from '@/features/booking/services/movies.effect';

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
export function useShowtimesEffect(movieId: string, date: string) {
  return useQuery({
    queryKey: queryKeys.showtimes.list(movieId, date),
    queryFn: () =>
      Effect.runPromise(
        moviesServiceEffect.getShowtimesWithResilience(movieId, date),
      ),
    enabled: !!movieId && !!date,
    staleTime: API_CONFIG.MOVIE_STALE_TIME,
  });
}

/**
 * Get showtime by ID (Effect version)
 *
 * @example
 * ```tsx
 * function ShowtimeDetail({ showtimeId }) {
 *   const { data: showtime, isLoading, error } = useShowtimeByIdEffect(showtimeId)
 *
 *   if (isLoading) return <Skeleton />
 *   if (error) return <Error message={error.message} />
 *
 *   return <ShowtimeDetail showtime={showtime} />
 * }
 * ```
 */
export function useShowtimeByIdEffect(id: string) {
  return useQuery({
    queryKey: queryKeys.showtimes.detail(id),
    queryFn: () =>
      Effect.runPromise(
        moviesServiceEffect.getShowtimeByIdWithResilience(id),
      ),
    enabled: !!id,
    staleTime: API_CONFIG.MOVIE_STALE_TIME,
  });
}
