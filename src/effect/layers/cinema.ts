/**
 * Cinema Layer Implementation
 *
 * This layer wraps the existing CinemaServiceEffect to enable dependency injection.
 * The original CinemaServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { CinemaService } from '../services'
import { CinemaServiceEffect } from '@/features/booking/services/cinema.effect'

export const CinemaServiceLive = Layer.effect(
  CinemaService,
  Effect.gen(function* () {
    return {
      getCinemas: () => CinemaServiceEffect.getCinemas(),
      getCinemasWithResilience: () =>
        CinemaServiceEffect.getCinemasWithResilience(),
      getCinemaById: (cinemaId: string) =>
        CinemaServiceEffect.getCinemaById(cinemaId),
      getCinemaByIdWithResilience: (cinemaId: string) =>
        CinemaServiceEffect.getCinemaByIdWithResilience(cinemaId),
      getCinemasByCity: (city: string) =>
        CinemaServiceEffect.getCinemasByCity(city),
      getCinemasByCityWithResilience: (city: string) =>
        CinemaServiceEffect.getCinemasByCityWithResilience(city),
    } as const
  }),
)
