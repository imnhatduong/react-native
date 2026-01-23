import { createElement } from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

interface BookingData {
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

interface MoveaWidgetProps {
  bookingData?: BookingData | null;
}

// Helper functions (outside component to avoid hook issues)
const getCountdown = (bookingData: BookingData | null): string | null => {
  if (!bookingData) return null;

  try {
    const showDateTime = new Date(
      `${bookingData.showDate}T${bookingData.showTime}`,
    );
    const now = new Date();
    const diff = showDateTime.getTime() - now.getTime();

    if (diff <= 0) {
      return 'Showtime reached!';
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  } catch (error) {
    console.error('Failed to calculate countdown:', error);
    return null;
  }
};

const formatShowDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
};

export const MoveaBookingWidget = ({ bookingData }: MoveaWidgetProps) => {
  const countdown = getCountdown(bookingData!);

  // Empty state
  if (!bookingData) {
    return createElement(
      FlexWidget,
      {
        style: {
          width: 'match_parent',
          height: 'match_parent',
          backgroundColor: '#0B0F2F',
          padding: 16,
          justifyContent: 'center',
          alignItems: 'center',
        },
        clickAction: 'navigate_to_home',
      },
      createElement(TextWidget, {
        text: '🎬',
        style: { fontSize: 40, textAlign: 'center' },
      }),
      createElement(TextWidget, {
        text: 'Movea',
        style: {
          fontSize: 20,
          fontWeight: 'bold',
          color: '#FFFFFF',
          marginTop: 8,
          textAlign: 'center',
        },
      }),
      createElement(TextWidget, {
        text: 'Book your next movie!',
        style: {
          fontSize: 12,
          color: '#B3B3B3',
          marginTop: 4,
          textAlign: 'center',
        },
      }),
    );
  }

  // Booking content state
  return createElement(
    FlexWidget,
    {
      style: {
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: '#0B0F2F',
        padding: 16,
        justifyContent: 'center',
      },
      clickAction: 'navigate_to_my_ticket',
    },
    // Movie Title
    createElement(TextWidget, {
      text: bookingData.movieTitle,
      style: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
      },
      maxLines: 2,
    }),

    // Cinema Name
    createElement(TextWidget, {
      text: `${bookingData.cinemaName}, ${bookingData.cinemaCity}`,
      style: {
        fontSize: 12,
        color: '#B3B3B3',
        marginTop: 4,
      },
    }),

    // Countdown Badge
    createElement(
      FlexWidget,
      {
        style: {
          flexDirection: 'row',
          backgroundColor: '#FF6B6B',
          padding: 8,
          marginTop: 8,
        },
      },
      createElement(TextWidget, {
        text: 'Starts in ',
        style: { fontSize: 10, color: '#FFFFFF' },
      }),
      createElement(TextWidget, {
        text: countdown || '',
        style: { fontSize: 14, fontWeight: 'bold', color: '#FFFFFF' },
      }),
    ),

    // Show Date and Time
    createElement(TextWidget, {
      text: formatShowDate(bookingData.showDate),
      style: {
        fontSize: 10,
        color: '#FFFFFF',
        marginTop: 8,
      },
    }),
    createElement(TextWidget, {
      text: bookingData.showTime,
      style: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#4ECDC4',
      },
    }),

    // Seat Numbers
    createElement(TextWidget, {
      text: `Seats: ${bookingData.seatNumbers.join(', ')}`,
      style: {
        fontSize: 10,
        color: '#B3B3B3',
        marginTop: 4,
      },
    }),

    // Booking Number
    createElement(TextWidget, {
      text: `Booking: #${bookingData.bookingNumber}`,
      style: {
        fontSize: 9,
        color: '#B3B3B3',
        marginTop: 2,
      },
    }),
  );
};
