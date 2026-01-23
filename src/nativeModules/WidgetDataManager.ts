/**
 * Native Module Wrapper - WidgetDataManager
 *
 * This module provides TypeScript interfaces and wrappers
 * for the native Android WidgetDataManager module.
 */

import { NativeModules, Platform } from 'react-native';

interface WidgetDataManagerInterface {
  saveWidgetData(data: string): Promise<boolean>;
  clearWidgetData(): Promise<boolean>;
  getWidgetData(): Promise<Record<string, any> | null>;
}

const LINKING_ERROR =
  `The package 'react-native-android-widget' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

const WidgetDataManager: WidgetDataManagerInterface =
  NativeModules.WidgetDataManager
    ? NativeModules.WidgetDataManager
    : new Proxy(
        {},
        {
          get() {
            throw new Error(LINKING_ERROR);
          },
        },
      );

/**
 * Save booking data to widget via native module
 * This syncs data to SharedPreferences for the native widget
 *
 * @param data - Widget booking data object
 */
export const saveWidgetDataNative = async (
  data: Record<string, any>,
): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return false;
  }

  try {
    const jsonString = JSON.stringify(data);
    return await WidgetDataManager.saveWidgetData(jsonString);
  } catch (error) {
    console.error('❌ Failed to save widget data via native module:', error);
    return false;
  }
};

/**
 * Clear widget data via native module
 */
export const clearWidgetDataNative = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return false;
  }

  try {
    return await WidgetDataManager.clearWidgetData();
  } catch (error) {
    console.error('❌ Failed to clear widget data via native module:', error);
    return false;
  }
};

/**
 * Get widget data via native module
 */
export const getWidgetDataNative = async (): Promise<Record<
  string,
  any
> | null> => {
  if (Platform.OS !== 'android') {
    return null;
  }

  try {
    return await WidgetDataManager.getWidgetData();
  } catch (error) {
    console.error('❌ Failed to get widget data via native module:', error);
    return null;
  }
};

export default WidgetDataManager;
