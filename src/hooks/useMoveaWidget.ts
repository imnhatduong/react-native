import { createElement, useCallback } from 'react';
import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import {
  clearWidgetData,
  getWidgetBookingData,
  saveBookingDataToWidget,
} from 'widget';
import { MoveaBookingWidget } from 'widget/MoveaBookingWidget';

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
 * Custom hook to manage Movea widget data
 *
 * This hook provides functions to:
 * - Update widget with new booking data
 * - Clear widget (show empty state)
 * - Get current widget data
 *
 * Only works on Android platform
 */
export const useMoveaWidget = () => {
  const isAndroid = Platform.OS === 'android';

  /**
   * Update widget with next upcoming booking
   * Call this after successful booking
   */
  const updateWidget = useCallback(
    async (bookingData: WidgetBookingData) => {
      if (!isAndroid) {
        return;
      }

      try {
        // Save data to AsyncStorage
        await saveBookingDataToWidget(bookingData);

        // Trigger widget to refresh and re-render with new data
        await requestWidgetUpdate({
          widgetName: 'MoveaBookingWidget',
          renderWidget: () => {
            // The widget will read the updated data from AsyncStorage
            return createElement(MoveaBookingWidget, { bookingData });
          },
        });
      } catch (error) {
        console.error('❌ Failed to update widget:', error);
      }
    },
    [isAndroid],
  );

  /**
   * Clear widget data (show empty state)
   * Call this when no upcoming bookings or booking is cancelled
   */
  const clearWidget = useCallback(async () => {
    if (!isAndroid) {
      return;
    }

    try {
      await clearWidgetData();
    } catch {
      return;
    }
  }, [isAndroid]);

  /**
   * Get current widget data
   */
  const getWidgetData =
    useCallback(async (): Promise<WidgetBookingData | null> => {
      if (!isAndroid) {
        return null;
      }

      try {
        const data = await getWidgetBookingData();
        return data;
      } catch (error) {
        console.error('❌ Failed to get widget data:', error);
        return null;
      }
    }, [isAndroid]);

  return {
    updateWidget,
    clearWidget,
    getWidgetData,
    isSupported: isAndroid,
  };
};
