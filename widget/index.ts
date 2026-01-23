/**
 * Movea Android Widget - Main Entry Point
 *
 * This file registers the widget with the app and exports
 * the widget task handler for React Native Android Widget library.
 */

import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from './widget-task-handler';

// Register the widget task handler
// This handles widget lifecycle events (ADD, UPDATE, RESIZE, DELETE, CLICK)
registerWidgetTaskHandler(widgetTaskHandler);

// Export the widget component
export { MoveaBookingWidget } from './MoveaBookingWidget';

// Export data management functions
export {
  saveBookingDataToWidget,
  clearWidgetData,
  getWidgetBookingData,
} from './widget-task-handler';
