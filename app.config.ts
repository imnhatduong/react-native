import { ConfigContext, ExpoConfig } from 'expo/config';
import type { WithAndroidWidgetsParams } from 'react-native-android-widget';

const widgetConfig: WithAndroidWidgetsParams = {
  widgets: [
    {
      name: 'MoveaBookingWidget',
      label: 'Movea - Next Movie',
      minWidth: '250dp',
      minHeight: '110dp',
      targetCellWidth: 4,
      targetCellHeight: 2,
      updatePeriodMillis: 1800000, // 30 minutes
      resizeMode: 'horizontal|vertical',
    },
  ],
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  owner: 'nhatduong-agilityio',
  name: 'Movie Ticket Booking',
  slug: 'movie-ticket-booking',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/movea-icon.png',
  scheme: 'movieticketbooking',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  assetBundlePatterns: ['assets/images/**', 'assets/fonts/**'],
  backgroundColor: '#0B0F2F',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.anonymous.movieticketbooking',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      UIBackgroundModes: ['remote-notification'],
      CFBundleURLTypes: [
        {
          CFBundleURLSchemes: ['movieticketbooking'],
          CFBundleURLName: 'com.anonymous.movieticketbooking',
        },
      ],
    },
    associatedDomains: ['applinks:movie-ticket-booking.expo.app'],
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/movea-icon.png',
      backgroundColor: '#0B0F2F',
    },
    edgeToEdgeEnabled: true,
    softwareKeyboardLayoutMode: 'pan',
    package: 'com.anonymous.movieticketbooking',
    predictiveBackGestureEnabled: false,
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          {
            scheme: 'movieticketbooking',
            host: '*',
          },
          {
            scheme: 'https',
            host: '*.movie-ticket-booking.expo.app',
            pathPrefix: '/auth',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
    bundler: 'metro',
  },
  plugins: [
    'expo-router',
    ['react-native-android-widget', widgetConfig],
    [
      'expo-splash-screen',
      {
        image: './assets/images/movea-icon.png',
        imageWidth: 120,
        resizeMode: 'contain',
        backgroundColor: '#0B0F2F',
        dark: {
          backgroundColor: '#0B0F2F',
        },
      },
    ],
    'expo-video',
    [
      'expo-camera',
      {
        photosPermission:
          'Allow $(PRODUCT_NAME) to access photos to choose profile picture',
        cameraPermission: 'Allow $(PRODUCT_NAME) to access your camera',
        microphonePermission: 'Allow $(PRODUCT_NAME) to access your microphone',
        recordAudioAndroid: true,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'The app needs access to your photos to choose profile picture',
        cameraPermission:
          'The app needs access to your camera for taking photos',
        microphonePermission:
          'The app needs access to your microphone for recording videos',
      },
    ],
    [
      'expo-secure-store',
      {
        configureAndroidBackup: true,
        faceIDPermission: 'Allow $(PRODUCT_NAME) to access your face ID',
        touchIDPermission: 'Allow $(PRODUCT_NAME) to access your touch ID',
      },
    ],
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'Allow $(PRODUCT_NAME) to use your location.',
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/images/movea-icon.png',
        color: '#0B0F2F',
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          enableBundleCompression: true,

          enablePngCrunchInReleaseBuilds: false,

          buildArchs: ['arm64-v8a'],

          buildFromSource: false,
          buildReactNativeFromSource: false,
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  primaryColor: '#0B0F2F',
  extra: {
    eas: {
      projectId: 'd545b6f9-ee6c-4ddf-8944-718047e7983e',
    },
  },
});
