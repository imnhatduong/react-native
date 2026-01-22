/**
 * Test Mock Utilities
 *
 * Provides ready-to-use mock Layers for testing Effect-TS services.
 * All mocks return sensible defaults that can be overridden per test.
 *
 * @example
 * ```ts
 * import { MockAuthServiceLayer } from "@/effect/utils/test-mocks"
 * import { runEffect } from "@/effect/utils/test-utils"
 * import { AuthService } from "@/effect/services"
 *
 * test("should sign in user", async () => {
 *   const program = Effect.gen(function* () {
 *     const service = yield* AuthService
 *     return yield* service.signIn({ email: "test@example.com", password: "password" })
 *   })
 *
 *   const result = await runEffect(program, MockAuthServiceLayer())
 *   expect(result).toHaveProperty("user")
 * })
 * ```
 */

import type { AuthSession } from '@/effect/types/common';
import type { CreateBookingData } from '@/features/booking/services/booking.effect';
import type { Booking } from '@/features/booking/types/booking';
import { BookingStatus, PaymentStatus } from '@/features/booking/types/booking';
import type { Cinema } from '@/features/booking/types/cinema';
import { SeatReservationStatus } from '@/features/booking/types/cinema';
import type { Movie } from '@/features/booking/types/movie';
import { MovieStatus } from '@/features/booking/types/movie';
import type { Wallet, WalletTransaction } from '@/features/wallet/types/wallet';
import {
  WalletTransactionStatus,
  WalletTransactionType,
} from '@/features/wallet/types/wallet';
import { Effect, Layer } from 'effect';
import {
  AuthService,
  BookingService,
  CinemaService,
  MovieService,
  WalletService,
} from '../services';
import { createMockLayer } from './service-helpers';

// ============================================
// Mock Auth Service
// ============================================

const mockAuthSession: AuthSession = {
  user: {
    id: 'mock-user-id',
    email: 'test@example.com',
    aud: 'authenticated',
    role: 'authenticated',
    created_at: Date.now().toString(),
    updated_at: Date.now().toString(),
    app_metadata: {},
    user_metadata: {},
  },
  session: {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: 'mock-user-id',
      email: 'test@example.com',
      aud: 'authenticated',
      role: 'authenticated',
      created_at: Date.now().toString(),
      updated_at: Date.now().toString(),
      app_metadata: {},
      user_metadata: {},
    },
  },
};

const defaultAuthService = {
  signUp: (_data: any) => Effect.succeed(mockAuthSession),
  signIn: (_data: any) => Effect.succeed(mockAuthSession),
  signInWithResilience: (_data: any) =>
    Effect.succeed({ result: mockAuthSession, weakPassword: false }),
  signInWithGoogle: () => Effect.succeed(mockAuthSession),
  signInWithFacebook: () => Effect.succeed(mockAuthSession),
  signOut: () => Effect.succeed(undefined),
  getSession: () => Effect.succeed(mockAuthSession),
  refreshSession: () => Effect.succeed(mockAuthSession),
  resetPassword: (_email: string) => Effect.succeed(undefined),
  updatePassword: (_newPassword: string) => Effect.succeed(undefined),
  verifyCurrentPassword: (_email: string, _password: string) =>
    Effect.succeed(true),
  changePassword: (_data: any) => Effect.succeed(undefined),
};

export const MockAuthServiceLayer = createMockLayer(
  AuthService,
  defaultAuthService,
);

// ============================================
// Mock Wallet Service
// ============================================

const mockWallet: Wallet = {
  id: 'mock-wallet-id',
  userId: 'mock-user-id',
  balance: 1000,
  currency: 'IDR',
  cardNumber: '',
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockTopUpTransaction: WalletTransaction = {
  id: 'mock-tx-id',
  walletId: 'mock-wallet-id',
  transactionType: WalletTransactionType.TOP_UP,
  amount: 100,
  balanceBefore: 900,
  balanceAfter: 1000,
  status: WalletTransactionStatus.COMPLETED,
  description: 'Mock top-up',
  referenceId: undefined,
  createdAt: new Date().toISOString(),
};

const mockPaymentTransaction: WalletTransaction = {
  id: 'mock-tx-payment-id',
  walletId: 'mock-wallet-id',
  transactionType: WalletTransactionType.PAYMENT,
  amount: -100,
  balanceBefore: 1000,
  balanceAfter: 900,
  status: WalletTransactionStatus.COMPLETED,
  description: 'Mock payment',
  referenceId: 'booking-123',
  createdAt: new Date().toISOString(),
};

const mockRefundTransaction: WalletTransaction = {
  id: 'mock-tx-refund-id',
  walletId: 'mock-wallet-id',
  transactionType: WalletTransactionType.REFUND,
  amount: 100,
  balanceBefore: 900,
  balanceAfter: 1000,
  status: WalletTransactionStatus.COMPLETED,
  description: 'Mock refund',
  referenceId: 'booking-123',
  createdAt: new Date().toISOString(),
};

const defaultWalletService = {
  createWallet: (_userId: string, _cardNumber?: string) =>
    Effect.succeed(mockWallet),
  getWallet: (_userId: string) => Effect.succeed(mockWallet),
  getWalletWithResilience: (_userId: string) => Effect.succeed(mockWallet),
  getTransactions: (_walletId: string, _page?: number, _pageSize?: number) =>
    Effect.succeed([mockTopUpTransaction]),
  getTransactionsWithResilience: (
    _walletId: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockTopUpTransaction]),
  getTransactionsPaginated: (
    _walletId: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockTopUpTransaction]),
  getTransactionsPaginatedWithResilience: (
    _walletId: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockTopUpTransaction]),
  topUp: (_walletId: string, _amount: number) =>
    Effect.succeed(mockTopUpTransaction),
  topUpWithResilience: (_walletId: string, _amount: number) =>
    Effect.succeed(mockTopUpTransaction),
  processPurchase: (_walletId: string, _amount: number, _bookingId: string) =>
    Effect.succeed(mockPaymentTransaction),
  processPurchaseWithResilience: (
    _walletId: string,
    _amount: number,
    _bookingId: string,
  ) => Effect.succeed(mockPaymentTransaction),
  refund: (_walletId: string, _amount: number, _bookingId: string) =>
    Effect.succeed(mockRefundTransaction),
  refundWithResilience: (
    _walletId: string,
    _amount: number,
    _bookingId: string,
  ) => Effect.succeed(mockRefundTransaction),
};

export const MockWalletServiceLayer = createMockLayer(
  WalletService,
  defaultWalletService,
);

// ============================================
// Mock Booking Service
// ============================================

const mockBooking: Booking = {
  id: 'mock-booking-id',
  userId: 'mock-user-id',
  bookingNumber: 'BK123',
  showtimeId: 'mock-showtime-id',
  seatNumbers: ['A1', 'A2'],
  totalSeats: 2,
  subtotal: 200,
  discountAmount: 0,
  totalAmount: 200,
  paymentMethod: 'wallet',
  promoCodeId: undefined,
  bookingStatus: BookingStatus.ACTIVE,
  paymentStatus: PaymentStatus.PAID,
  expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockSeatReservation = {
  id: 'mock-reservation-id',
  showtimeId: 'mock-showtime-id',
  userId: 'mock-user-id',
  seatNumbers: ['A1', 'A2'],
  status: SeatReservationStatus.RESERVED,
  reservedUntil: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  createdAt: new Date().toISOString(),
};

const defaultBookingService = {
  getBookings: (_userId: string, _status?: string) =>
    Effect.succeed([mockBooking]),
  getBookingsWithResilience: (_userId: string, _status?: string) =>
    Effect.succeed([mockBooking]),
  getBookingById: (_bookingId: string) => Effect.succeed(mockBooking),
  getBookingByIdWithResilience: (_bookingId: string) =>
    Effect.succeed(mockBooking),
  createBooking: (_data: CreateBookingData) => Effect.succeed(mockBooking),
  createBookingWithResilience: (_data: CreateBookingData) =>
    Effect.succeed(mockBooking),
  cancelBooking: (_bookingId: string) =>
    Effect.succeed({ success: true, bookingId: _bookingId }),
  cancelBookingWithResilience: (_bookingId: string) =>
    Effect.succeed({ success: true, bookingId: _bookingId }),
  reserveSeats: (_showtimeId: string, _userId: string, _seats: string[]) =>
    Effect.succeed(mockSeatReservation),
  reserveSeatsWithResilience: (
    _showtimeId: string,
    _userId: string,
    _seats: string[],
  ) => Effect.succeed(mockSeatReservation),
  releaseSeats: (_reservationId: string) => Effect.succeed(undefined),
  getBookingsPaginated: (
    _userId: string,
    _status?: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockBooking]),
  getBookingsPaginatedWithResilience: (
    _userId: string,
    _status?: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockBooking]),
};

export const MockBookingServiceLayer = createMockLayer(
  BookingService,
  defaultBookingService,
);

// ============================================
// Mock Movie Service
// ============================================

const mockMovie: Movie = {
  id: 'mock-movie-id',
  title: 'Test Movie',
  synopsis: 'Test description',
  durationMinutes: 120,
  posterUrl: 'https://example.com/poster.jpg',
  trailerUrl: ['https://youtube.com/watch?v=test'],
  releaseDate: '2024-01-01',
  status: MovieStatus.NOW_PLAYING,
  genre: [],
  rating: 4.5,
  castCrew: {
    actors: [],
    directors: [],
    producers: [],
    writers: [],
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockShowtime = {
  id: 'mock-showtime-id',
  movieId: 'mock-movie-id',
  cinemaId: 'mock-cinema-id',
  showDate: '2024-01-01',
  startTime: '10:00',
  endTime: '12:00',
  price: 100,
  availableSeats: 100,
};

const defaultMovieService = {
  getMovies: (_status?: any) => Effect.succeed([mockMovie]),
  getMoviesWithResilience: (_status?: any) => Effect.succeed([mockMovie]),
  getMovieById: (_movieId: string) => Effect.succeed(mockMovie),
  getMovieByIdWithResilience: (_movieId: string) => Effect.succeed(mockMovie),
  searchMoviesPaginated: (_query: string, _page?: number, _pageSize?: number) =>
    Effect.succeed([mockMovie]),
  searchMoviesPaginatedWithResilience: (
    _query: string,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockMovie]),
  getMoviesByGenre: (_genre: any) => Effect.succeed([mockMovie]),
  getMoviesByGenreWithResilience: (_genre: any) => Effect.succeed([mockMovie]),
  getMoviesByGenrePaginated: (
    _genre: any,
    _status?: any,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockMovie]),
  getMoviesByGenrePaginatedWithResilience: (
    _genre: any,
    _status?: any,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockMovie]),
  getShowtimes: (_movieId: string, _date: string) =>
    Effect.succeed([mockShowtime]),
  getShowtimesWithResilience: (_movieId: string, _date: string) =>
    Effect.succeed([mockShowtime]),
  getShowtimeById: (_showtimeId: string) => Effect.succeed(mockShowtime),
  getShowtimeByIdWithResilience: (_showtimeId: string) =>
    Effect.succeed(mockShowtime),
  getMoviesPaginated: (_status?: any, _page?: number, _pageSize?: number) =>
    Effect.succeed([mockMovie]),
  getMoviesPaginatedWithResilience: (
    _status?: any,
    _page?: number,
    _pageSize?: number,
  ) => Effect.succeed([mockMovie]),
};

export const MockMovieServiceLayer = createMockLayer(
  MovieService,
  defaultMovieService,
);

// ============================================
// Mock Cinema Service
// ============================================

const mockCinema: Cinema = {
  id: 'mock-cinema-id',
  name: 'Test Cinema',
  location: 'Jakarta',
  address: '123 Test Street',
  city: 'Jakarta',
  facilities: [],
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const defaultCinemaService = {
  getCinemas: () => Effect.succeed([mockCinema]),
  getCinemasWithResilience: () => Effect.succeed([mockCinema]),
  getCinemaById: (_cinemaId: string) => Effect.succeed(mockCinema),
  getCinemaByIdWithResilience: (_cinemaId: string) =>
    Effect.succeed(mockCinema),
  getCinemasByCity: (_city: string) => Effect.succeed([mockCinema]),
  getCinemasByCityWithResilience: (_city: string) =>
    Effect.succeed([mockCinema]),
};

export const MockCinemaServiceLayer = createMockLayer(
  CinemaService,
  defaultCinemaService,
);

// ============================================
// Test Layer Composition Helpers
// ============================================

/**
 * Create a test layer by combining multiple mock layers
 *
 * @example
 * ```ts
 * import { createTestLayer } from "@/effect/utils/test-mocks"
 * import { MockAuthServiceLayer, MockWalletServiceLayer } from "@/effect/utils/test-mocks"
 *
 * const testLayer = createTestLayer(
 *   MockAuthServiceLayer(),
 *   MockWalletServiceLayer()
 * )
 * ```
 */
export const createTestLayer = (...layers: Layer.Layer<any, any, any>[]) => {
  return Layer.mergeAll(layers[0], layers[1], layers[2], layers[3], layers[4]);
};

/**
 * Pre-configured test layer with all services mocked (happy path)
 */
export const AllServicesSuccessLayer = createTestLayer(
  MockAuthServiceLayer(),
  MockWalletServiceLayer(),
  MockBookingServiceLayer(),
  MockMovieServiceLayer(),
  MockCinemaServiceLayer(),
);
