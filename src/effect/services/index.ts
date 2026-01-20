/**
 * Effect-TS Service Definitions
 *
 * This file defines all service interfaces using Context.Tag.
 * These enable type-safe dependency injection with Effect-TS Layers.
 *
 * @see https://effect.website/docs/requirements-management/services
 */

import { Context, Effect } from 'effect';
import type { TimeoutException } from 'effect/Cause';

// ============================================
// Error Types
// ============================================
import { AuthError } from '../errors/auth';
import { BookingError } from '../errors/booking';
import { CameraError } from '../errors/camera';
import { CinemaError } from '../errors/cinema';
import { MovieError } from '../errors/movie';
import { NotificationError } from '../errors/notification';
import { SettingError } from '../errors/setting';
import { TicketError } from '../errors/ticket';
import { WalletError } from '../errors/wallet';

// ============================================
// Type Imports
// ============================================
import type {
  ChangePasswordData,
  SignInData,
  SignUpData,
  UpdateProfileData,
  UserProfile,
} from '@/features/auth/types/auth';
import { CreateBookingData } from '@/features/booking/services/booking.effect';
import type {
  Booking,
  Ticket,
  TicketStatus,
} from '@/features/booking/types/booking';
import type {
  Cinema,
  SeatReservation,
  Showtime,
} from '@/features/booking/types/cinema';
import type {
  GenreMovie,
  Movie,
  MovieStatus,
} from '@/features/booking/types/movie';
import { Wallet, WalletTransaction } from '@/features/wallet/types/wallet';

// Common Type Definitions
import type {
  AuthResponseWithWeakPassword,
  AuthSession,
  NotificationData,
  ScheduledNotificationInfo,
  NotificationReceived,
  NotificationResponse,
  NotificationSubscription,
  LaunchImageLibraryOptions,
  PushToken,
  ExpiredTicket,
} from '@/effect/types/common';

// ============================================
// Auth Service
// ============================================

export class AuthService extends Context.Tag('AuthService')<
  AuthService,
  {
    readonly signUp: (
      data: SignUpData,
    ) => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly signIn: (
      data: SignInData,
    ) => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly signInWithResilience: (
      data: SignInData,
    ) => Effect.Effect<
      AuthResponseWithWeakPassword | null,
      AuthError | TimeoutException,
      never
    >;
    readonly signInWithGoogle: () => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly signInWithFacebook: () => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly signOut: () => Effect.Effect<void, AuthError, never>;
    readonly getSession: () => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly refreshSession: () => Effect.Effect<AuthSession | null, AuthError, never>;
    readonly resetPassword: (
      email: string,
    ) => Effect.Effect<void, AuthError, never>;
    readonly updatePassword: (
      newPassword: string,
    ) => Effect.Effect<void, AuthError, never>;
    readonly verifyCurrentPassword: (
      email: string,
      password: string,
    ) => Effect.Effect<boolean, AuthError, never>;
    readonly changePassword: (
      data: ChangePasswordData,
    ) => Effect.Effect<void, AuthError, never>;
  }
>() {}

// ============================================
// Wallet Service
// ============================================

export class WalletService extends Context.Tag('WalletService')<
  WalletService,
  {
    readonly createWallet: (
      userId: string,
      cardNumber?: string,
    ) => Effect.Effect<Wallet, WalletError, never>;
    readonly getWallet: (
      userId: string,
    ) => Effect.Effect<Wallet, WalletError, never>;
    readonly getWalletWithResilience: (
      userId: string,
    ) => Effect.Effect<Wallet, WalletError | TimeoutException, never>;
    readonly getTransactions: (
      walletId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<WalletTransaction[], WalletError, never>;
    readonly getTransactionsWithResilience: (
      walletId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<WalletTransaction[], WalletError | TimeoutException, never>;
    readonly getTransactionsPaginated: (
      walletId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<WalletTransaction[], WalletError | Wallet, never>;
    readonly getTransactionsPaginatedWithResilience: (
      walletId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<WalletTransaction[], WalletError | TimeoutException, never>;
    readonly topUp: (
      walletId: string,
      amount: number,
    ) => Effect.Effect<WalletTransaction, WalletError, never>;
    readonly topUpWithResilience: (
      walletId: string,
      amount: number,
    ) => Effect.Effect<WalletTransaction, WalletError | TimeoutException, never>;
    readonly processPurchase: (
      walletId: string,
      amount: number,
      bookingId: string,
    ) => Effect.Effect<WalletTransaction, WalletError, never>;
    readonly processPurchaseWithResilience: (
      walletId: string,
      amount: number,
      bookingId: string,
    ) => Effect.Effect<WalletTransaction, WalletError | TimeoutException, never>;
    readonly refund: (
      walletId: string,
      amount: number,
      bookingId: string,
    ) => Effect.Effect<WalletTransaction, WalletError, never>;
    readonly refundWithResilience: (
      walletId: string,
      amount: number,
      bookingId: string,
    ) => Effect.Effect<WalletTransaction, WalletError | TimeoutException, never>;
  }
>() {}

// ============================================
// Booking Service
// ============================================

export class BookingService extends Context.Tag('BookingService')<
  BookingService,
  {
    readonly getBookings: (
      userId: string,
      status?: string,
    ) => Effect.Effect<Booking[], BookingError, never>;
    readonly getBookingsWithResilience: (
      userId: string,
      status?: string,
    ) => Effect.Effect<Booking[], BookingError | TimeoutException, never>;
    readonly getBookingById: (
      bookingId: string,
    ) => Effect.Effect<Booking, BookingError, never>;
    readonly getBookingByIdWithResilience: (
      bookingId: string,
    ) => Effect.Effect<Booking, BookingError | TimeoutException, never>;
    readonly createBooking: (
      data: CreateBookingData,
    ) => Effect.Effect<Booking, BookingError, never>;
    readonly createBookingWithResilience: (
      data: CreateBookingData,
    ) => Effect.Effect<Booking, BookingError | TimeoutException, never>;
    readonly cancelBooking: (
      bookingId: string,
    ) => Effect.Effect<
      { success: boolean; bookingId: string },
      BookingError,
      never
    >;
    readonly cancelBookingWithResilience: (
      bookingId: string,
    ) => Effect.Effect<
      { success: boolean; bookingId: string },
      BookingError | TimeoutException,
      never
    >;
    readonly reserveSeats: (
      showtimeId: string,
      userId: string,
      seats: string[],
    ) => Effect.Effect<SeatReservation, BookingError, never>;
    readonly reserveSeatsWithResilience: (
      showtimeId: string,
      userId: string,
      seats: string[],
    ) => Effect.Effect<SeatReservation, BookingError | TimeoutException, never>;
    readonly releaseSeats: (
      reservationId: string,
    ) => Effect.Effect<void, BookingError, never>;
    readonly getBookingsPaginated: (
      userId: string,
      status?: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Booking[], BookingError, never>;
    readonly getBookingsPaginatedWithResilience: (
      userId: string,
      status?: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Booking[], BookingError | TimeoutException, never>;
  }
>() {}

// ============================================
// Movie Service
// ============================================

export class MovieService extends Context.Tag('MovieService')<
  MovieService,
  {
    readonly getMovies: (
      status?: MovieStatus,
    ) => Effect.Effect<Movie[], MovieError, never>;
    readonly getMoviesWithResilience: (
      status?: MovieStatus,
    ) => Effect.Effect<Movie[], MovieError | TimeoutException, never>;
    readonly getMovieById: (
      movieId: string,
    ) => Effect.Effect<Movie, MovieError, never>;
    readonly getMovieByIdWithResilience: (
      movieId: string,
    ) => Effect.Effect<Movie, MovieError | TimeoutException, never>;
    readonly searchMoviesPaginated: (
      query: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError, never>;
    readonly searchMoviesPaginatedWithResilience: (
      query: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError | TimeoutException, never>;
    readonly getMoviesByGenre: (
      genre: GenreMovie,
    ) => Effect.Effect<Movie[], MovieError, never>;
    readonly getMoviesByGenreWithResilience: (
      genre: GenreMovie,
    ) => Effect.Effect<Movie[], MovieError | TimeoutException, never>;
    readonly getMoviesByGenrePaginated: (
      genre: GenreMovie,
      status?: MovieStatus,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError, never>;
    readonly getMoviesByGenrePaginatedWithResilience: (
      genre: GenreMovie,
      status?: MovieStatus,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError | TimeoutException, never>;
    readonly getShowtimes: (
      movieId: string,
      date: string,
    ) => Effect.Effect<Showtime[], MovieError, never>;
    readonly getShowtimesWithResilience: (
      movieId: string,
      date: string,
    ) => Effect.Effect<Showtime[], MovieError | TimeoutException, never>;
    readonly getShowtimeById: (
      showtimeId: string,
    ) => Effect.Effect<Showtime, MovieError, never>;
    readonly getShowtimeByIdWithResilience: (
      showtimeId: string,
    ) => Effect.Effect<Showtime, MovieError | TimeoutException, never>;
    readonly getMoviesPaginated: (
      status?: MovieStatus,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError, never>;
    readonly getMoviesPaginatedWithResilience: (
      status?: MovieStatus,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Movie[], MovieError | TimeoutException, never>;
  }
>() {}

// ============================================
// Cinema Service
// ============================================

export class CinemaService extends Context.Tag('CinemaService')<
  CinemaService,
  {
    readonly getCinemas: () => Effect.Effect<Cinema[], CinemaError, never>;
    readonly getCinemasWithResilience: () => Effect.Effect<
      Cinema[],
      CinemaError | TimeoutException,
      never
    >;
    readonly getCinemaById: (
      cinemaId: string,
    ) => Effect.Effect<Cinema, CinemaError, never>;
    readonly getCinemaByIdWithResilience: (
      cinemaId: string,
    ) => Effect.Effect<Cinema, CinemaError | TimeoutException, never>;
    readonly getCinemasByCity: (
      city: string,
    ) => Effect.Effect<Cinema[], CinemaError, never>;
    readonly getCinemasByCityWithResilience: (
      city: string,
    ) => Effect.Effect<Cinema[], CinemaError | TimeoutException, never>;
  }
>() {}

// ============================================
// Ticket Service
// ============================================

export class TicketService extends Context.Tag('TicketService')<
  TicketService,
  {
    readonly getTickets: (
      userId: string,
    ) => Effect.Effect<Ticket[], TicketError, never>;
    readonly getTicketsWithResilience: (
      userId: string,
    ) => Effect.Effect<Ticket[], TicketError | TimeoutException, never>;
    readonly getTicketById: (
      ticketId: string,
    ) => Effect.Effect<Ticket, TicketError, never>;
    readonly getTicketByIdWithResilience: (
      ticketId: string,
    ) => Effect.Effect<Ticket, TicketError | TimeoutException, never>;
    readonly validateTicket: (
      qrData: string,
    ) => Effect.Effect<
      { valid: boolean; ticket: Ticket; message: string },
      TicketError,
      never
    >;
    readonly validateTicketWithResilience: (
      qrData: string,
    ) => Effect.Effect<
      { valid: boolean; ticket: Ticket; message: string },
      TicketError | TimeoutException,
      never
    >;
    readonly getTicketsPaginated: (
      userId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Ticket[], TicketError, never>;
    readonly getTicketsPaginatedWithResilience: (
      userId: string,
      page?: number,
      pageSize?: number,
    ) => Effect.Effect<Ticket[], TicketError | TimeoutException, never>;
  }
>() {}

// ============================================
// Ticket Expiration Service
// ============================================

export class TicketExpirationService extends Context.Tag(
  'TicketExpirationService',
)<
  TicketExpirationService,
  {
    readonly checkAndExpireTickets: () => Effect.Effect<
      number,
      TicketError,
      never
    >;
    readonly checkAndExpireTicketsWithResilience: () => Effect.Effect<
      number,
      TicketError | TimeoutException,
      never
    >;
    readonly checkTicketStatus: (
      ticketId: string,
    ) => Effect.Effect<TicketStatus, TicketError, never>;
    readonly checkTicketStatusWithResilience: (
      ticketId: string,
    ) => Effect.Effect<TicketStatus, TicketError | TimeoutException, never>;
    readonly getExpiredTickets: (
      userId: string,
    ) => Effect.Effect<ExpiredTicket[], TicketError, never>;
    readonly getExpiredTicketsWithResilience: (
      userId: string,
    ) => Effect.Effect<ExpiredTicket[], TicketError | TimeoutException, never>;
    readonly startPeriodicCheck: (
      intervalMinutes?: number,
    ) => Effect.Effect<NodeJS.Timeout, never, never>;
    readonly stopPeriodicCheck: (
      interval: NodeJS.Timeout,
    ) => Effect.Effect<void, never, never>;
  }
>() {}

// ============================================
// Camera Service
// ============================================

export class CameraService extends Context.Tag('CameraService')<
  CameraService,
  {
    readonly requestCameraPermission: () => Effect.Effect<
      boolean,
      CameraError,
      never
    >;
    readonly requestGalleryPermission: () => Effect.Effect<
      boolean,
      CameraError,
      never
    >;
    readonly launchImageLibrary: (
      options: LaunchImageLibraryOptions,
    ) => Effect.Effect<string, CameraError, never>;
    readonly compressImage: (
      imagePath: string,
    ) => Effect.Effect<string, CameraError, never>;
    readonly compressImageWithResilience: (
      imagePath: string,
    ) => Effect.Effect<string, CameraError | TimeoutException, never>;
    readonly validateImageSize: (
      imagePath: string,
    ) => Effect.Effect<void, CameraError, never>;
    readonly pickImageFromGallery: () => Effect.Effect<
      string,
      CameraError,
      never
    >;
  }
>() {}

// ============================================
// Profile Service
// ============================================

export class ProfileService extends Context.Tag('ProfileService')<
  ProfileService,
  {
    readonly getProfile: (
      userId: string,
    ) => Effect.Effect<UserProfile, SettingError, never>;
    readonly getProfileWithResilience: (
      userId: string,
    ) => Effect.Effect<UserProfile, SettingError | TimeoutException, never>;
    readonly updateProfile: (
      userId: string,
      data: UpdateProfileData,
    ) => Effect.Effect<UserProfile, SettingError | TimeoutException, never>;
    readonly updateProfileWithResilience: (
      userId: string,
      data: UpdateProfileData,
    ) => Effect.Effect<UserProfile, SettingError | TimeoutException, never>;
    readonly uploadAvatar: (
      userId: string,
      file: { uri: string; type?: string; name?: string; oldAvatarUrl?: string },
    ) => Effect.Effect<string, SettingError | TimeoutException, never>;
    readonly uploadAvatarWithResilience: (
      userId: string,
      file: { uri: string; type?: string; name?: string; oldAvatarUrl?: string },
    ) => Effect.Effect<string, SettingError | TimeoutException, never>;
    readonly deleteAvatar: (
      avatarUrl: string,
    ) => Effect.Effect<void, SettingError, never>;
  }
>() {}

// ============================================
// Push Notification Service
// ============================================

export class PushNotificationService extends Context.Tag(
  'PushNotificationService',
)<
  PushNotificationService,
  {
    readonly registerForPushNotifications: () => Effect.Effect<
      string | null,
      NotificationError,
      never
    >;
    readonly registerForPushNotificationsWithResilience: () => Effect.Effect<
      string | null,
      NotificationError | TimeoutException,
      never
    >;
    readonly scheduleLocalNotification: (
      title: string,
      body: string,
      data?: NotificationData,
      triggerSeconds?: number,
    ) => Effect.Effect<string, NotificationError, never>;
    readonly scheduleLocalNotificationWithResilience: (
      title: string,
      body: string,
      data?: NotificationData,
      triggerSeconds?: number,
    ) => Effect.Effect<string, NotificationError | TimeoutException, never>;
    readonly sendLocalNotification: (
      title: string,
      body: string,
      data?: NotificationData,
    ) => Effect.Effect<string, NotificationError, never>;
    readonly sendLocalNotificationWithResilience: (
      title: string,
      body: string,
      data?: NotificationData,
    ) => Effect.Effect<string, NotificationError | TimeoutException, never>;
    readonly cancelAllScheduledNotifications: () => Effect.Effect<
      void,
      NotificationError,
      never
    >;
    readonly cancelNotification: (
      notificationId: string,
    ) => Effect.Effect<void, NotificationError, never>;
    readonly getAllScheduledNotifications: () => Effect.Effect<
      ScheduledNotificationInfo[],
      NotificationError,
      never
    >;
    readonly scheduleTicketExpirationNotification: (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      expirationDate: Date,
    ) => Effect.Effect<string, NotificationError, never>;
    readonly scheduleTicketExpirationNotificationWithResilience: (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      expirationDate: Date,
    ) => Effect.Effect<string, NotificationError | TimeoutException, never>;
    readonly scheduleShowReminderNotification: (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      showDateTime: Date,
    ) => Effect.Effect<string, NotificationError, never>;
    readonly scheduleShowReminderNotificationWithResilience: (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      showDateTime: Date,
    ) => Effect.Effect<string, NotificationError | TimeoutException, never>;
    readonly addNotificationReceivedListener: (
      callback: (notification: NotificationReceived) => void,
    ) => NotificationSubscription;
    readonly addNotificationResponseReceivedListener: (
      callback: (response: NotificationResponse) => void,
    ) => NotificationSubscription;
  }
>() {}

// ============================================
// Push Token Service
// ============================================

export class PushTokenService extends Context.Tag('PushTokenService')<
  PushTokenService,
  {
    readonly savePushToken: (
      userId: string,
      token: string,
      platform: 'ios' | 'android',
    ) => Effect.Effect<void, NotificationError, never>;
    readonly savePushTokenWithResilience: (
      userId: string,
      token: string,
      platform: 'ios' | 'android',
    ) => Effect.Effect<void, NotificationError | TimeoutException, never>;
    readonly getUserPushTokens: (
      userId: string,
    ) => Effect.Effect<PushToken[], NotificationError, never>;
    readonly getUserPushTokensWithResilience: (
      userId: string,
    ) => Effect.Effect<PushToken[], NotificationError | TimeoutException, never>;
    readonly deactivatePushToken: (
      userId: string,
      expoPushToken: string,
    ) => Effect.Effect<void, NotificationError, never>;
    readonly deactivatePushTokenWithResilience: (
      userId: string,
      expoPushToken: string,
    ) => Effect.Effect<void, NotificationError | TimeoutException, never>;
    readonly deletePushToken: (
      userId: string,
      expoPushToken: string,
    ) => Effect.Effect<void, NotificationError, never>;
    readonly deletePushTokenWithResilience: (
      userId: string,
      expoPushToken: string,
    ) => Effect.Effect<void, NotificationError | TimeoutException, never>;
  }
>() {}
