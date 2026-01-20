/**
 * Booking Layer Implementation
 *
 * This layer wraps the existing BookingsServiceEffect to enable dependency injection.
 * The original BookingsServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { BookingService } from '../services'
import { BookingsServiceEffect } from '@/features/booking/services/booking.effect'
import type { CreateBookingData } from '@/features/booking/services/booking.effect'

export const BookingServiceLive = Layer.effect(
  BookingService,
  Effect.gen(function* () {
    return {
      getBookings: (userId: string, status?: string) =>
        BookingsServiceEffect.getBookings(userId, status),
      getBookingsWithResilience: (userId: string, status?: string) =>
        BookingsServiceEffect.getBookingsWithResilience(userId, status),
      getBookingById: (bookingId: string) =>
        BookingsServiceEffect.getBookingById(bookingId),
      getBookingByIdWithResilience: (bookingId: string) =>
        BookingsServiceEffect.getBookingByIdWithResilience(bookingId),
      createBooking: (data: CreateBookingData) =>
        BookingsServiceEffect.createBooking(data),
      createBookingWithResilience: (data: CreateBookingData) =>
        BookingsServiceEffect.createBookingWithResilience(data),
      cancelBooking: (bookingId: string) =>
        BookingsServiceEffect.cancelBooking(bookingId),
      cancelBookingWithResilience: (bookingId: string) =>
        BookingsServiceEffect.cancelBookingWithResilience(bookingId),
      reserveSeats: (showtimeId: string, userId: string, seats: string[]) =>
        BookingsServiceEffect.reserveSeats(showtimeId, userId, seats),
      reserveSeatsWithResilience: (showtimeId: string, userId: string, seats: string[]) =>
        BookingsServiceEffect.reserveSeatsWithResilience(showtimeId, userId, seats),
      releaseSeats: (reservationId: string) =>
        BookingsServiceEffect.releaseSeats(reservationId),
      getBookingsPaginated: (
        userId: string,
        status?: string,
        page?: number,
        pageSize?: number,
      ) => BookingsServiceEffect.getBookingsPaginated(userId, status, page, pageSize),
      getBookingsPaginatedWithResilience: (
        userId: string,
        status?: string,
        page?: number,
        pageSize?: number,
      ) =>
        BookingsServiceEffect.getBookingsPaginatedWithResilience(
          userId,
          status,
          page,
          pageSize,
        ),
    } as const
  }),
)
