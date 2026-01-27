/**
 * Cinema Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of cinema operations with:
 * - Type-safe error handling using CinemaError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Cinema filtering by city
 * - Cinema hall management
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import { Effect, pipe } from 'effect';

// Types
import { Cinema } from '@/features/booking/types/cinema';

// Utils
import { keysToCamel } from '@/utils/convert';

// Supabase
import { supabase } from '@/services/supabase/client';

// Error
import { CinemaError } from '@/effect/errors';

// Schedules
import { retrySchedule } from '@/effect/utils';

/**
 * Cinema Service - Effect-based implementation
 */
export class CinemaServiceEffect {
  /**
   * Get all active cinemas
   */
  static getCinemas() {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('cinemas')
            .select('*')
            .eq('is_active', true);

          return result;
        },
        catch: error => CinemaError.networkError(error),
      });

      if (error) {
        return yield* CinemaError.loadFailed('Failed to fetch cinemas', error);
      }

      if (!data || data.length === 0) {
        return [] as Cinema[];
      }

      return keysToCamel(data) as Cinema[];
    });
  }

  /**
   * Get all active cinemas with resilience
   */
  static getCinemasWithResilience() {
    return pipe(
      CinemaServiceEffect.getCinemas(),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() => CinemaError.timeout('Fetching cinemas timed out')),
    );
  }

  /**
   * Get cinema by ID with halls
   */
  static getCinemaById(cinemaId: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('cinemas')
            .select('*, cinema_halls(*)')
            .eq('id', cinemaId)
            .single();

          return result;
        },
        catch: error => CinemaError.networkError(error),
      });

      if (error) {
        if (error.code === 'PGRST116') {
          return yield* CinemaError.notFound(cinemaId);
        }
        return yield* CinemaError.loadFailed('Failed to fetch cinema details', error);
      }

      return keysToCamel(data) as Cinema;
    });
  }

  /**
   * Get cinema by ID with resilience
   */
  static getCinemaByIdWithResilience(cinemaId: string) {
    return pipe(
      CinemaServiceEffect.getCinemaById(cinemaId),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        CinemaError.timeout('Fetching cinema details timed out'),
      ),
    );
  }

  /**
   * Get cinemas by city
   */
  static getCinemasByCity(city: string) {
    return Effect.gen(function* () {
      const { data, error } = yield* Effect.tryPromise({
        try: async () => {
          const result = await supabase
            .from('cinemas')
            .select('*')
            .eq('city', city)
            .eq('is_active', true);

          return result;
        },
        catch: error => CinemaError.networkError(error),
      });

      if (error) {
        return yield* CinemaError.fetchByCityFailed(city, error);
      }

      if (!data || data.length === 0) {
        return [] as Cinema[];
      }

      return keysToCamel(data) as Cinema[];
    });
  }

  /**
   * Get cinemas by city with resilience
   */
  static getCinemasByCityWithResilience(city: string) {
    return pipe(
      CinemaServiceEffect.getCinemasByCity(city),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        CinemaError.timeout(`Fetching cinemas in ${city} timed out`),
      ),
    );
  }
}

/**
 * Export singleton instance
 */
export const cinemaServiceEffect = CinemaServiceEffect;
