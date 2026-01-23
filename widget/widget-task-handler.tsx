import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { MoveaBookingWidget } from './MoveaBookingWidget';

const WIDGET_DATA_KEY = 'widget_booking_data';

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

// Widget name mapping - maps widget name to React component
const nameToWidget = {
  MoveaBookingWidget: MoveaBookingWidget,
};

export const widgetTaskHandler = async (props: WidgetTaskHandlerProps) => {
  const widgetInfo = props.widgetInfo;
  const WidgetComponent =
    nameToWidget[widgetInfo.widgetName as keyof typeof nameToWidget];

  if (!WidgetComponent) {
    console.warn(
      '⚠️ Unknown widget:',
      widgetInfo.widgetName,
      '- Available:',
      Object.keys(nameToWidget),
    );
    return;
  }

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
      await renderBookingWidget(props, WidgetComponent);
      break;

    case 'WIDGET_UPDATE':
      await renderBookingWidget(props, WidgetComponent);
      break;

    case 'WIDGET_RESIZED':
      await renderBookingWidget(props, WidgetComponent);
      break;

    case 'WIDGET_DELETED':
      // Cleanup widget data if needed
      break;

    case 'WIDGET_CLICK':
      // Handle click actions to navigate to specific screens
      const clickAction = props.clickAction;

      if (clickAction === 'navigate_to_my_ticket') {
        // Navigate to My Ticket screen
        Linking.openURL('movieticketbooking:///(main)/(tabs)/my-ticket');
      } else if (clickAction === 'navigate_to_home') {
        // Navigate to Home screen
        Linking.openURL('movieticketbooking:///(main)/(tabs)/home');
      }
      break;

    default:
      break;
  }
};

const renderBookingWidget = async (
  props: WidgetTaskHandlerProps,
  WidgetComponent: typeof MoveaBookingWidget,
) => {
  try {
    // Get booking data from AsyncStorage
    const bookingDataJson = await AsyncStorage.getItem(WIDGET_DATA_KEY);
    let bookingData: BookingData | null = null;

    if (bookingDataJson) {
      try {
        bookingData = JSON.parse(bookingDataJson);
      } catch (error) {
        console.error('Failed to parse booking data:', error);
      }
    }

    // Render widget with booking data
    props.renderWidget(<WidgetComponent bookingData={bookingData} />);
  } catch (error) {
    console.error('Failed to render widget:', error);
  }
};

/**
 * Save booking data to widget storage
 * Call this when user creates a new booking
 */
export const saveBookingDataToWidget = async (bookingData: BookingData) => {
  try {
    // Save to AsyncStorage (the react-native-android-widget library handles this)
    await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(bookingData));
  } catch (error) {
    console.error('Failed to save booking data to widget:', error);
  }
};

/**
 * Clear booking data from widget (show empty state)
 * Call this when there are no more upcoming bookings
 */
export const clearWidgetData = async () => {
  try {
    await AsyncStorage.removeItem(WIDGET_DATA_KEY);
  } catch (error) {
    console.error('Failed to clear widget data:', error);
  }
};

/**
 * Get current booking data from widget storage
 */
export const getWidgetBookingData = async (): Promise<BookingData | null> => {
  try {
    const bookingDataJson = await AsyncStorage.getItem(WIDGET_DATA_KEY);
    if (bookingDataJson) {
      return JSON.parse(bookingDataJson);
    }
    return null;
  } catch (error) {
    console.error('Failed to get widget booking data:', error);
    return null;
  }
};
