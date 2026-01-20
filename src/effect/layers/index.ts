/**
 * Root Application Layer
 *
 * This merges all service layers into a single dependency graph
 * that can be provided to Effect programs.
 *
 * @example
 * ```tsx
 * import { AppLayer } from "@/effect/layers"
 * import { runEffectWithLayer } from "@/effect/providers/runtime"
 *
 * const program = Effect.gen(function* () {
 *   const auth = yield* AuthService
 *   const wallet = yield* WalletService
 *   // ... use services
 * })
 *
 * await runEffectWithLayer(program, AppLayer)
 * ```
 */

import { Layer } from 'effect'

// Service Layers
import { AuthServiceLive } from './auth'
import { WalletServiceLive } from './wallet'
import { BookingServiceLive } from './booking'
import { MovieServiceLive } from './movie'
import { CinemaServiceLive } from './cinema'
import { TicketServiceLive } from './ticket'
import { TicketExpirationServiceLive } from './ticket-expiration'
import { CameraServiceLive } from './camera'
import { ProfileServiceLive } from './profile'
import { PushNotificationServiceLive } from './push-notification'
import { PushTokenServiceLive } from './push-token'

// Service Tags
import { AuthService } from '../services'
import { WalletService } from '../services'
import { BookingService } from '../services'
import { MovieService } from '../services'
import { CinemaService } from '../services'
import { TicketService } from '../services'
import { TicketExpirationService } from '../services'
import { CameraService } from '../services'
import { ProfileService } from '../services'
import { PushNotificationService } from '../services'
import { PushTokenService } from '../services'

/**
 * Main App Layer
 *
 * Combines all service implementations into a single Layer.
 * Provide this Layer to Effect programs to enable dependency injection.
 *
 * @example
 * ```tsx
 * import { AppLayer } from "@/effect/layers"
 * import { runEffectWithLayer } from "@/effect/providers/runtime"
 *
 * const result = await runEffectWithLayer(
 *   myProgram,
 *   AppLayer
 * )
 * ```
 */
export const AppLayer = Layer.mergeAll(
  AuthServiceLive,
  WalletServiceLive,
  BookingServiceLive,
  MovieServiceLive,
  CinemaServiceLive,
  TicketServiceLive,
  TicketExpirationServiceLive,
  CameraServiceLive,
  ProfileServiceLive,
  PushNotificationServiceLive,
  PushTokenServiceLive,
)

/**
 * Development App Layer
 *
 * Same as AppLayer but with additional development tools enabled.
 * Use this during development for better debugging experience.
 */
export const DevAppLayer = AppLayer // Will merge with DevTools when needed

/**
 * Re-export all service tags for convenience
 *
 * @example
 * ```tsx
 * import { AuthService, WalletService } from "@/effect/layers"
 *
 * const program = Effect.gen(function* () {
 *   const auth = yield* AuthService
 *   const wallet = yield* WalletService
 *   // ...
 * })
 * ```
 */
export {
  AuthService,
  WalletService,
  BookingService,
  MovieService,
  CinemaService,
  TicketService,
  TicketExpirationService,
  CameraService,
  ProfileService,
  PushNotificationService,
  PushTokenService,
}

/**
 * Re-export all service layers for convenience
 *
 * Useful when you need to provide specific layers instead of the full AppLayer.
 *
 * @example
 * ```tsx
 * import { AuthServiceLive, WalletServiceLive } from "@/effect/layers"
 *
 * const customLayer = Layer.mergeAll(
 *   AuthServiceLive,
 *   WalletServiceLive
 * )
 * ```
 */
export {
  AuthServiceLive,
  WalletServiceLive,
  BookingServiceLive,
  MovieServiceLive,
  CinemaServiceLive,
  TicketServiceLive,
  TicketExpirationServiceLive,
  CameraServiceLive,
  ProfileServiceLive,
  PushNotificationServiceLive,
  PushTokenServiceLive,
}
