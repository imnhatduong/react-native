/**
 * Widget Helper - Transform booking data for widget display
 *
 * This module transforms booking data from the app's format
 * to the widget's expected format and handles widget updates.
 */

import type { Booking } from '@/features/booking/types/booking';
import { useMoveaWidget } from '@/hooks/useMoveaWidget';

export interface WidgetBookingData {
  movieTitle: string;
  posterUrl: string;
  showDate: string;
  showTime: string;
  endTime: string;
  cinemaName: string;
  cinemaCity: string;
  seatNumbers: string[];
  bookingNumber: string;
}

/**
 * Transform booking data to widget format
 *
 * @param booking - Full booking object with showtime and movie details
 * @returns Widget-formatted booking data
 */
export const transformBookingToWidgetData = (
  booking: Booking,
): WidgetBookingData | null => {
  if (!booking.showtime?.movie) {
    console.warn('⚠️ Cannot transform booking: missing showtime or movie data');
    return null;
  }

  const { showtime } = booking;
  const { bookingNumber, seatNumbers } = booking;

  return {
    movieTitle: showtime.movie?.title!,
    posterUrl: showtime.movie?.posterUrl!,
    showDate: showtime.showDate,
    showTime: showtime.showTime,
    endTime: showtime.endTime,
    cinemaName: showtime.cinemaHall?.cinema?.name || 'Cinema',
    cinemaCity: showtime.cinemaHall?.cinema?.city || 'City',
    seatNumbers: seatNumbers || [],
    bookingNumber: bookingNumber || '',
  };
};

/**
 * Find the next upcoming booking from a list of bookings
 *
 * @param bookings - Array of booking objects
 * @returns The next upcoming booking or null
 */
export const findNextUpcomingBooking = (
  bookings: Booking[],
): Booking | null => {
  if (!bookings || bookings.length === 0) {
    return null;
  }

  const now = new Date();

  // Filter for active bookings with future showtimes
  const upcomingBookings = bookings
    .filter(booking => {
      if (!booking.showtime) {
        return false;
      }

      const showDateTime = new Date(
        `${booking.showtime.showDate}T${booking.showtime.showTime}`,
      );

      const isActive = booking.bookingStatus === 'active';
      const isFuture = showDateTime > now;

      // Only check booking status and if it's in the future
      // Don't check showtime.status as it might not be 'active'
      return isActive && isFuture;
    })
    .sort((a, b) => {
      const dateA = new Date(`${a.showtime!.showDate}T${a.showtime!.showTime}`);
      const dateB = new Date(`${b.showtime!.showDate}T${b.showtime!.showTime}`);
      return dateA.getTime() - dateB.getTime();
    });

  return upcomingBookings[0] || null;
};

/**
 * Custom hook to automatically update widget with next booking
 *
 * This hook fetches active bookings and updates the widget
 * with the next upcoming movie.
 *
 * @example
 * ```tsx
 * function BookingSuccessScreen() {
 *   useUpdateWidgetWithNextBooking();
 *   return <SuccessMessage />;
 * }
 * ```
 */
export const useUpdateWidgetWithNextBooking = () => {
  const { updateWidget, clearWidget, isSupported } = useMoveaWidget();

  const updateWidgetFromBookings = (bookings: Booking[]) => {
    if (!isSupported) {
      return; // Widget only supported on Android
    }

    if (!bookings || bookings.length === 0) {
      clearWidget();
      return;
    }

    const nextBooking = findNextUpcomingBooking(bookings);

    if (nextBooking) {
      const widgetData = transformBookingToWidgetData(nextBooking);
      if (widgetData) {
        updateWidget(widgetData);
      }
    } else {
      clearWidget();
    }
  };

  return { updateWidgetFromBookings, isSupported };
};
