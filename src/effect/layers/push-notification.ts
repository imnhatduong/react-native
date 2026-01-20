/**
 * Push Notification Layer Implementation
 *
 * This layer wraps the existing PushNotificationServiceEffect to enable dependency injection.
 * The original PushNotificationServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { PushNotificationService } from '../services'
import { PushNotificationServiceEffect } from '@/services/notification/push-notification.effect'
import type {
  NotificationData,
  NotificationReceived,
  NotificationResponse,
} from '@/effect/types/common'

export const PushNotificationServiceLive = Layer.effect(
  PushNotificationService,
  Effect.gen(function* () {
    return {
      registerForPushNotifications: () =>
        PushNotificationServiceEffect.registerForPushNotifications(),
      registerForPushNotificationsWithResilience: () =>
        PushNotificationServiceEffect.registerForPushNotificationsWithResilience(),
      scheduleLocalNotification: (
        title: string,
        body: string,
        data?: NotificationData,
        triggerSeconds?: number,
      ) =>
        PushNotificationServiceEffect.scheduleLocalNotification(
          title,
          body,
          data,
          triggerSeconds,
        ),
      scheduleLocalNotificationWithResilience: (
        title: string,
        body: string,
        data?: NotificationData,
        triggerSeconds?: number,
      ) =>
        PushNotificationServiceEffect.scheduleLocalNotificationWithResilience(
          title,
          body,
          data,
          triggerSeconds,
        ),
      sendLocalNotification: (
        title: string,
        body: string,
        data?: NotificationData,
      ) =>
        PushNotificationServiceEffect.sendLocalNotification(title, body, data),
      sendLocalNotificationWithResilience: (
        title: string,
        body: string,
        data?: NotificationData,
      ) =>
        PushNotificationServiceEffect.sendLocalNotificationWithResilience(
          title,
          body,
          data,
        ),
      cancelAllScheduledNotifications: () =>
        PushNotificationServiceEffect.cancelAllScheduledNotifications(),
      cancelNotification: (notificationId: string) =>
        PushNotificationServiceEffect.cancelNotification(notificationId),
      getAllScheduledNotifications: () =>
        PushNotificationServiceEffect.getAllScheduledNotifications(),
      scheduleTicketExpirationNotification: (
        ticketId: string,
        movieTitle: string,
        showDate: string,
        showTime: string,
        expirationDate: Date,
      ) =>
        PushNotificationServiceEffect.scheduleTicketExpirationNotification(
          ticketId,
          movieTitle,
          showDate,
          showTime,
          expirationDate,
        ),
      scheduleTicketExpirationNotificationWithResilience: (
        ticketId: string,
        movieTitle: string,
        showDate: string,
        showTime: string,
        expirationDate: Date,
      ) =>
        PushNotificationServiceEffect.scheduleTicketExpirationNotificationWithResilience(
          ticketId,
          movieTitle,
          showDate,
          showTime,
          expirationDate,
        ),
      scheduleShowReminderNotification: (
        ticketId: string,
        movieTitle: string,
        showDate: string,
        showTime: string,
        showDateTime: Date,
      ) =>
        PushNotificationServiceEffect.scheduleShowReminderNotification(
          ticketId,
          movieTitle,
          showDate,
          showTime,
          showDateTime,
        ),
      scheduleShowReminderNotificationWithResilience: (
        ticketId: string,
        movieTitle: string,
        showDate: string,
        showTime: string,
        showDateTime: Date,
      ) =>
        PushNotificationServiceEffect.scheduleShowReminderNotificationWithResilience(
          ticketId,
          movieTitle,
          showDate,
          showTime,
          showDateTime,
        ),
      addNotificationReceivedListener: (callback: (notification: NotificationReceived) => void) =>
        PushNotificationServiceEffect.addNotificationReceivedListener(callback),
      addNotificationResponseReceivedListener: (
        callback: (response: NotificationResponse) => void,
      ) =>
        PushNotificationServiceEffect.addNotificationResponseReceivedListener(
          callback,
        ),
    } as const
  }),
)
