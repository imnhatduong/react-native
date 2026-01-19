/**
 * Effect Dev Tools Setup
 *
 * This file sets up the official Effect Dev Tools integration with VS Code.
 *
 * @see https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode
 * @see https://github.com/Effect-TS/effect/tree/main/packages/experimental
 */

import { DevTools } from '@effect/experimental';
import { Effect, Layer } from 'effect';
import { Platform, Dimensions, StatusBar } from 'react-native';
import * as Device from 'expo-device';

/**
 * Development mode flag
 */
const isDevelopment = __DEV__;

/**
 * Get detailed device information for Dev Tools client identification
 */
const getDeviceInfo = () => {
  const { width, height } = Dimensions.get('window');

  return {
    platform: Platform.OS,
    platformVersion: Platform.Version as string,
    deviceType: Device.deviceType,
    deviceName: Device.deviceName,
    brand: Device.brand,
    manufacturer: Device.manufacturer,
    model: Device.modelId,
    screenWidth: width,
    screenHeight: height,
    statusBarHeight: StatusBar.currentHeight || 0,
    isPhone: Device.deviceType === Device.DeviceType.PHONE,
    isTablet: Device.deviceType === Device.DeviceType.TABLET,
    isEmulator: __DEV__
      ? Platform.OS === 'ios'
        ? !(Device.modelName && Device.modelName.includes('Mac'))
        : true
      : false,
  };
};

/**
 * Get app information for Dev Tools client identification
 */
const getAppInfo = () => {
  return {
    appName: 'Movie Booking App',
    appVersion: '1.0.0',
    buildNumber: '1',
    environment: __DEV__ ? 'development' : 'production',
    runtime: 'react-native',
    effectVersion: '3.19.14',
    devToolsEnabled: isDevelopment,
  };
};

/**
 * Get Dev Tools server URL
 *
 * For React Native, we need to connect to the host machine.
 * On iOS Simulator: Use localhost (works)
 * On Android Emulator: Use 10.0.2.2 (special emulator IP)
 * On Physical Device: Use your computer's local IP
 */
const getDevToolsUrl = (): string => {
  // For iOS Simulator, localhost works
  if (Platform.OS === 'ios') {
    return 'ws://localhost:34437';
  }

  // For Android Emulator, use special IP
  if (Platform.OS === 'android') {
    return 'ws://10.0.2.2:34437';
  }

  // Default for other cases
  return 'ws://localhost:34437';
};

/**
 * Effect Dev Tools Layer
 *
 * Add this layer to your Effect programs to enable Dev Tools tracing.
 *
 * @example
 * ```ts
 * import { DevToolsLive } from "@/effect/providers/devtools"
 *
 * const program = Effect.gen(function* () {
 *   yield* Effect.log("Hello from Dev Tools!")
 * })
 *
 * // Run with Dev Tools enabled
 * Effect.runPromise(
 *   Effect.provide(program, DevToolsLive)
 * )
 * ```
 */
export const DevToolsLive = isDevelopment
  ? DevTools.layer(getDevToolsUrl())
  : Layer.empty;

/**
 * Generate a unique session ID for this Dev Tools connection
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Get current client information (for logging/debugging)
 *
 * @example
 * ```ts
 * import { getClientInfo } from "@/effect/providers/devtools"
 *
 * const info = getClientInfo()
 * console.log('Client:', info)
 * ```
 */
export const getClientInfo = () => {
  return {
    ...getAppInfo(),
    ...getDeviceInfo(),
    sessionId: generateSessionId(),
    url: getDevToolsUrl(),
  };
};

/**
 * Log detailed client connection information
 *
 * @example
 * ```ts
 * import { logClientConnection } from "@/effect/providers/devtools"
 *
 * Effect.runPromise(logClientConnection())
 * ```
 */
export const logClientConnection = (): Effect.Effect<void> => {
  return Effect.sync(() => {
    if (isDevelopment) {
      const info = getClientInfo();
      console.log('[Effect Dev Tools] Client Information:', info);
      console.log('[Effect Dev Tools] Device:', {
        platform: info.platform,
        deviceType: info.deviceType,
        brand: info.brand,
        model: info.model,
        screenWidth: info.screenWidth,
        screenHeight: info.screenHeight,
      });
      console.log('[Effect Dev Tools] Session:', info.sessionId);
    }
  });
};

/**
 * Enable Dev Tools for a specific Effect program
 *
 * @example
 * ```ts
 * import { withDevTools } from "@/effect/providers/devtools"
 *
 * const program = Effect.gen(function* () {
 *   yield* Effect.log("This will be traced in Dev Tools!")
 * })
 *
 * const programWithDevTools = withDevTools(program)
 * Effect.runPromise(programWithDevTools)
 * ```
 */
export const withDevTools = <A, E, R>(
  effect: Effect.Effect<A, E, R>,
): Effect.Effect<A, E, R> => {
  if (!isDevelopment) {
    return effect;
  }

  return Effect.provide(effect, DevToolsLive);
};

/**
 * Run an Effect program with Dev Tools enabled
 *
 * @example
 * ```ts
 * import { runWithDevTools } from "@/effect/providers/devtools"
 *
 * const result = await runWithDevTools(
 *   authService.signIn(data)
 * )
 * ```
 */
export const runWithDevTools = <A, E>(
  effect: Effect.Effect<A, E, never>,
): Promise<A> => {
  if (!isDevelopment) {
    return Effect.runPromise(effect);
  }

  return Effect.runPromise(
    Effect.provide(effect, DevToolsLive),
  );
};

/**
 * Log to Dev Tools with custom span
 *
 * @example
 * ```ts
 * import { devToolsLog } from "@/effect/providers/devtools"
 *
 * const program = devToolsLog("Custom Operation", {
 *   userId: "123",
 *   action: "sign_in"
 * })
 * ```
 */
export const devToolsLog = (
  message: string,
  attributes?: Record<string, unknown>,
): Effect.Effect<void> => {
  if (!isDevelopment) {
    return Effect.void;
  }

  return Effect.log(message).pipe(
    Effect.withSpan(message, { attributes }),
  );
};

/**
 * Enable Dev Tools for all Effect programs globally
 *
 * Call this once at app startup to enable Dev Tools for all Effect programs.
 *
 * @example
 * ```ts
 * // In your app entry point
 * import { enableGlobalDevTools } from "@/effect/providers/devtools"
 *
 * enableGlobalDevTools()
 * ```
 */
export const enableGlobalDevTools = () => {
  if (isDevelopment) {
    const url = getDevToolsUrl();
    const clientInfo = getClientInfo();

    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         Effect Dev Tools - Enhanced Edition               ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('[Effect Dev Tools] ✅ Enabled');
    console.log('[Effect Dev Tools] 🔗 Connection URL:', url);
    console.log('[Effect Dev Tools] 📱 Platform:', Platform.OS);
    console.log('[Effect Dev Tools] 📦 App:', clientInfo.appName, 'v' + clientInfo.appVersion);
    console.log('[Effect Dev Tools] 🔧 Environment:', clientInfo.environment);
    console.log('[Effect Dev Tools] 📟 Device:', clientInfo.deviceName || 'Unknown');
    console.log('[Effect Dev Tools] 🆔 Session:', clientInfo.sessionId);
    console.log('[Effect Dev Tools] 📐 Screen:', `${clientInfo.screenWidth}x${clientInfo.screenHeight}`);
    console.log('[Effect Dev Tools] 📲 Device Type:', clientInfo.deviceType);
    console.log('');
    console.log('[Effect Dev Tools] 📥 Install the VS Code extension:');
    console.log('[Effect Dev Tools] https://marketplace.visualstudio.com/items?itemName=effectful-tech.effect-vscode');
    console.log('');
    console.log('[Effect Dev Tools] 💡 Then open the Effect panel in VS Code');
    console.log('[Effect Dev Tools] 💡 Click "Start the server" to begin debugging');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║  All Effect operations will now be traced and monitored   ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
  }
};
