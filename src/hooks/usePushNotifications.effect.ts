/**
 * Push Notifications Hook - Effect-TS Implementation
 *
 * This hook uses Effect-TS for type-safe error handling with push notifications.
 *
 * @see https://effect.website/docs/essentials/EffectGen
 */

import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// Effect
import { Effect } from 'effect';

// Layers
import {
  AppLayer,
  PushNotificationService,
  PushTokenService,
} from '@/effect/layers';
import { runEffectWithLayer } from '@/effect/providers/runtime';

// Stores
import { useAuthStore } from '@/features/auth/store/auth.effect';

// Constants
import { ROUTES } from '@/constants';

// Metrics
import { AppMetrics } from '@/effect/telemetry/metrics';

/**
 * usePushNotificationsEffect - Hook for managing push notifications
 *
 * This hook provides:
 * - Push notification registration
 * - Token management
 * - Notification listeners
 * - Scheduling notifications
 *
 * @example
 * ```tsx
 * function App() {
 *   const { scheduleTicketExpiration, scheduleShowReminder } = usePushNotificationsEffect()
 *
 *   const handleBooking = async (booking: Booking) => {
 *     await scheduleTicketExpiration(
 *       ticket.id,
 *       movie.title,
 *       showDate,
 *       showTime,
 *       expirationDate
 *     )
 *   }
 *
 *   return <AppNavigation />
 * }
 * ```
 */
export const usePushNotificationsEffect = () => {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] =
    useState<Notifications.Notification | null>(null);
  const notificationListener = useRef<Notifications.EventSubscription>(null);
  const responseListener = useRef<Notifications.EventSubscription>(null);

  /**
   * Handle notification tap
   */
  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data;

      // Navigate based on notification type
      if (data.type === 'ticket_expiring' || data.type === 'show_reminder') {
        const ticketId = data.ticketId as string;
        if (ticketId) {
          router.push(ROUTES.TICKET_DETAILS(ticketId));
        }
      }
    },
    [router],
  );

  useEffect(() => {
    // Register for push notifications
    const registerPushNotifications = async () => {
      if (!user?.id) return;

      try {
        const program = Effect.gen(function* () {
          const service = yield* PushNotificationService;
          return yield* service.registerForPushNotificationsWithResilience();
        });
        const token = await runEffectWithLayer(
          program,
          AppLayer,
          'notification_register_push',
          AppMetrics.notificationSendCount,
          AppMetrics.notificationSendFailed,
        );

        // iOS Simulator: token will be null
        // This is EXPECTED and OK!
        if (token) {
          setExpoPushToken(token);

          // Save token to Supabase (only if we have a token)
          const platform = Platform.OS as 'ios' | 'android';
          const saveProgram = Effect.gen(function* () {
            const service = yield* PushTokenService;
            return yield* service.savePushTokenWithResilience(
              user.id,
              token,
              platform,
            );
          });
          await runEffectWithLayer(
            saveProgram,
            AppLayer,
            'notification_save_token',
            AppMetrics.notificationSendCount,
            AppMetrics.notificationSendFailed,
          );
        } else {
          // This is normal on iOS simulator
          setExpoPushToken(null);
        }
      } catch (error) {
        // Don't throw - app should continue to work
        Effect.runPromise(
          Effect.logError('Failed to register for push notifications', {
            error,
          }),
        );
      }
    };

    registerPushNotifications();

    // Listen for notifications received while app is foregrounded
    const listenerProgram = Effect.gen(function* () {
      const service = yield* PushNotificationService;
      return service.addNotificationReceivedListener;
    });
    const addNotificationReceivedListener = Effect.runSync(
      Effect.provide(listenerProgram, AppLayer),
    );
    notificationListener.current = addNotificationReceivedListener(
      notification => {
        setNotification(notification);
      },
    );

    // Listen for user interactions with notifications
    const responseProgram = Effect.gen(function* () {
      const service = yield* PushNotificationService;
      return service.addNotificationResponseReceivedListener;
    });
    const addNotificationResponseReceivedListener = Effect.runSync(
      Effect.provide(responseProgram, AppLayer),
    );
    responseListener.current = addNotificationResponseReceivedListener(
      response => {
        handleNotificationResponse(response);
      },
    );

    // Cleanup
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [handleNotificationResponse, user?.id]);

  /**
   * Schedule ticket expiration notification
   */
  const scheduleTicketExpiration = useCallback(
    async (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      expirationDate: Date,
    ) => {
      try {
        const program = Effect.gen(function* () {
          const service = yield* PushNotificationService;
          return yield* service.scheduleTicketExpirationNotificationWithResilience(
            ticketId,
            movieTitle,
            showDate,
            showTime,
            expirationDate,
          );
        });
        const notificationId = await runEffectWithLayer(
          program,
          AppLayer,
          'notification_schedule_expiration',
          AppMetrics.notificationSendCount,
          AppMetrics.notificationSendFailed,
        );

        return notificationId;
      } catch (error) {
        Effect.runPromise(
          Effect.logError('Failed to schedule expiration notification', {
            error,
          }),
        );
        throw error;
      }
    },
    [],
  );

  /**
   * Schedule show reminder notification
   */
  const scheduleShowReminder = useCallback(
    async (
      ticketId: string,
      movieTitle: string,
      showDate: string,
      showTime: string,
      showDateTime: Date,
    ) => {
      try {
        const program = Effect.gen(function* () {
          const service = yield* PushNotificationService;
          return yield* service.scheduleShowReminderNotificationWithResilience(
            ticketId,
            movieTitle,
            showDate,
            showTime,
            showDateTime,
          );
        });
        const notificationId = await runEffectWithLayer(
          program,
          AppLayer,
          'notification_schedule_reminder',
          AppMetrics.notificationSendCount,
          AppMetrics.notificationSendFailed,
        );
        return notificationId;
      } catch (error) {
        Effect.runPromise(
          Effect.logError('Failed to schedule reminder notification', {
            error,
          }),
        );
        throw error;
      }
    },
    [],
  );

  return {
    expoPushToken,
    notification,
    scheduleTicketExpiration,
    scheduleShowReminder,
  };
};
