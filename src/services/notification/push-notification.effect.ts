/**
 * Push Notification Service - Effect-TS Implementation
 *
 * This file provides Effect-TS implementation of push notification operations with:
 * - Type-safe error handling using NotificationError
 * - Retry logic with exponential backoff
 * - Timeout protection for long-running operations
 * - Local and push notification management
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Effect, pipe } from 'effect';

// Error
import { NotificationError } from '@/effect/errors/notification';

// Schedules
import { retrySchedule } from '@/effect/utils';

// Set notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Push Notification Service - Effect-based implementation
 */
export class PushNotificationServiceEffect {
  /**
   * Register for push notifications and get Expo Push Token
   */
  static registerForPushNotifications() {
    return Effect.gen(function* () {
      // iOS Simulator: Device.isDevice = false
      const isPhysicalDevice = Device.isDevice;

      // Get current permission status
      const { status: existingStatus } = yield* Effect.tryPromise({
        try: async () => {
          const result = await Notifications.getPermissionsAsync();
          return result;
        },
        catch: error =>
          NotificationError.registrationFailed(error),
      });

      let finalStatus = existingStatus;

      // Request permissions if not granted
      if (existingStatus !== 'granted') {
        const { status } = yield* Effect.tryPromise({
          try: async () => {
            const result = await Notifications.requestPermissionsAsync();
            return result;
          },
          catch: error =>
            NotificationError.permissionDenied(),
        });

        finalStatus = status;
      }

      // Check if permission granted
      if (finalStatus !== 'granted') {
        return null;
      }

      // iOS Simulator: This will return null
      if (!isPhysicalDevice) {
        return null;
      }

      // Get Expo Push Token (only works on physical device)
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;

      if (!projectId) {
        return null;
      }

      const token = yield* Effect.tryPromise({
        try: async () => {
          const result = await Notifications.getExpoPushTokenAsync({
            projectId,
          });
          return result;
        },
        catch: error =>
          NotificationError.registrationFailed(error),
      });

      // Configure notification channel for Android
      if (Platform.OS === 'android') {
        yield* Effect.tryPromise({
          try: async () => {
            const result = await Notifications.setNotificationChannelAsync(
              'default',
              {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
              },
            );
            return result;
          },
          catch: error =>
            NotificationError.registrationFailed(error),
        });
      }

      return token.data;
    });
  }

  /**
   * Register for push notifications with resilience
   */
  static registerForPushNotificationsWithResilience() {
    return pipe(
      PushNotificationServiceEffect.registerForPushNotifications(),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Push notification registration timed out'),
      ),
    );
  }

  /**
   * Schedule local notification (for testing)
   */
  static scheduleLocalNotification(
    title: string,
    body: string,
    data?: Record<string, any>,
    triggerSeconds: number = 5,
  ) {
    return Effect.gen(function* () {
      const notificationId = yield* Effect.tryPromise({
        try: async () => {
          const result = await Notifications.scheduleNotificationAsync({
            content: {
              title,
              body,
              data,
              sound: true,
              priority: Notifications.AndroidNotificationPriority.HIGH,
            },
            trigger: {
              seconds: triggerSeconds,
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            },
          });

          return result;
        },
        catch: error =>
          NotificationError.schedulingFailed('Local notification', error),
      });

      return notificationId;
    });
  }

  /**
   * Schedule local notification with resilience
   */
  static scheduleLocalNotificationWithResilience(
    title: string,
    body: string,
    data?: Record<string, any>,
    triggerSeconds: number = 5,
  ) {
    return pipe(
      PushNotificationServiceEffect.scheduleLocalNotification(
        title,
        body,
        data,
        triggerSeconds,
      ),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Scheduling notification timed out'),
      ),
    );
  }

  /**
   * Send immediate local notification
   */
  static sendLocalNotification(
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    return Effect.tryPromise({
      try: async () => {
        const result = await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            data,
            sound: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
          },
          trigger: null, // null means send immediately
        });

        return result;
      },
      catch: error =>
        NotificationError.sendFailed('Local notification', error),
    });
  }

  /**
   * Send local notification with resilience
   */
  static sendLocalNotificationWithResilience(
    title: string,
    body: string,
    data?: Record<string, any>,
  ) {
    return pipe(
      PushNotificationServiceEffect.sendLocalNotification(title, body, data),
      Effect.retry(retrySchedule),
      Effect.timeout('10 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Sending notification timed out'),
      ),
    );
  }

  /**
   * Cancel all scheduled notifications
   */
  static cancelAllScheduledNotifications() {
    return Effect.tryPromise({
      try: async () => {
        const result = await Notifications.cancelAllScheduledNotificationsAsync();
        return result;
      },
      catch: error =>
        NotificationError.cancellationFailed(error),
    });
  }

  /**
   * Cancel specific notification
   */
  static cancelNotification(notificationId: string) {
    return Effect.tryPromise({
      try: async () => {
        const result = await Notifications.cancelScheduledNotificationAsync(
          notificationId,
        );
        return result;
      },
      catch: error =>
        NotificationError.cancellationFailed(error),
    });
  }

  /**
   * Get all scheduled notifications
   */
  static getAllScheduledNotifications() {
    return Effect.tryPromise({
      try: async () => {
        const result = await Notifications.getAllScheduledNotificationsAsync();
        return result;
      },
      catch: error =>
        NotificationError.sendFailed('Get scheduled notifications', error),
    });
  }

  /**
   * Schedule notification for ticket expiration
   */
  static scheduleTicketExpirationNotification(
    ticketId: string,
    movieTitle: string,
    showDate: string,
    showTime: string,
    expirationDate: Date,
  ) {
    return Effect.gen(function* () {
      const now = new Date();
      const timeUntilExpiration = expirationDate.getTime() - now.getTime();
      const secondsUntilExpiration = Math.floor(timeUntilExpiration / 1000);

      // Don't schedule if already expired
      if (secondsUntilExpiration <= 0) {
        return '';
      }

      // Schedule notification 1 hour before expiration
      const notificationTime = secondsUntilExpiration - 60 * 60; // 1 hour before

      if (notificationTime <= 0) {
        // If less than 1 hour until expiration, notify immediately
        const notificationId = yield* PushNotificationServiceEffect.sendLocalNotification(
          'Ticket Expiring Soon! ⏰',
          `Your ticket for "${movieTitle}" expires soon! Show: ${showDate} at ${showTime}`,
          {
            type: 'ticket_expiring',
            ticketId,
            movieTitle,
            showDate,
            showTime,
          },
        );

        return notificationId;
      }

      // Schedule notification for 1 hour before expiration
      const notificationId = yield* PushNotificationServiceEffect.scheduleLocalNotification(
        'Ticket Expiring Soon! ⏰',
        `Your ticket for "${movieTitle}" will expire in 1 hour! Show: ${showDate} at ${showTime}`,
        {
          type: 'ticket_expiring',
          ticketId,
          movieTitle,
          showDate,
          showTime,
        },
        notificationTime,
      );

      return notificationId;
    });
  }

  /**
   * Schedule ticket expiration notification with resilience
   */
  static scheduleTicketExpirationNotificationWithResilience(
    ticketId: string,
    movieTitle: string,
    showDate: string,
    showTime: string,
    expirationDate: Date,
  ) {
    return pipe(
      PushNotificationServiceEffect.scheduleTicketExpirationNotification(
        ticketId,
        movieTitle,
        showDate,
        showTime,
        expirationDate,
      ),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Scheduling expiration notification timed out'),
      ),
    );
  }

  /**
   * Schedule notification for show reminder (1 hour before show)
   */
  static scheduleShowReminderNotification(
    ticketId: string,
    movieTitle: string,
    showDate: string,
    showTime: string,
    showDateTime: Date,
  ) {
    return Effect.gen(function* () {
      const now = new Date();
      const timeUntilShow = showDateTime.getTime() - now.getTime();
      const secondsUntilShow = Math.floor(timeUntilShow / 1000);

      // Don't schedule if show already started
      if (secondsUntilShow <= 0) {
        return '';
      }

      // Schedule notification 1 hour before show
      const notificationTime = secondsUntilShow - 60 * 60; // 1 hour before

      if (notificationTime <= 0) {
        // If less than 1 hour until show, notify immediately
        const notificationId = yield* PushNotificationServiceEffect.sendLocalNotification(
          'Show Starting Soon! 🎬',
          `"${movieTitle}" starts soon at ${showTime}! Don't be late!`,
          {
            type: 'show_reminder',
            ticketId,
            movieTitle,
            showDate,
            showTime,
          },
        );

        return notificationId;
      }

      // Schedule notification
      const notificationId = yield* PushNotificationServiceEffect.scheduleLocalNotification(
        'Show Starting Soon! 🎬',
        `"${movieTitle}" starts in 1 hour at ${showTime}! Get ready!`,
        {
          type: 'show_reminder',
          ticketId,
          movieTitle,
          showDate,
          showTime,
        },
        notificationTime,
      );

      return notificationId;
    });
  }

  /**
   * Schedule show reminder notification with resilience
   */
  static scheduleShowReminderNotificationWithResilience(
    ticketId: string,
    movieTitle: string,
    showDate: string,
    showTime: string,
    showDateTime: Date,
  ) {
    return pipe(
      PushNotificationServiceEffect.scheduleShowReminderNotification(
        ticketId,
        movieTitle,
        showDate,
        showTime,
        showDateTime,
      ),
      Effect.retry(retrySchedule),
      Effect.timeout('15 seconds'),
      Effect.mapError(() =>
        NotificationError.timeout('Scheduling reminder notification timed out'),
      ),
    );
  }

  /**
   * Add notification received listener
   * Note: This is a side effect function, not a pure Effect
   */
  static addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void,
  ): Notifications.EventSubscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Add notification response listener (when user taps notification)
   * Note: This is a side effect function, not a pure Effect
   */
  static addNotificationResponseReceivedListener(
    callback: (response: Notifications.NotificationResponse) => void,
  ): Notifications.EventSubscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }
}

/**
 * Export singleton instance
 */
export const pushNotificationServiceEffect = PushNotificationServiceEffect;
