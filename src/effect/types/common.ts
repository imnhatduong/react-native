/**
 * Shared type definitions for Effect-TS services
 *
 * This file contains common TypeScript interfaces used across
 * multiple Effect-TS service definitions to avoid `any` types.
 */

import type { Session, User } from '@supabase/supabase-js';
import type * as ImagePicker from 'expo-image-picker';
import type * as Notifications from 'expo-notifications';

// ============================================
// Auth Types
// ============================================

/**
 * Supabase Session data structure
 * @see https://supabase.com/docs/reference/javascript/auth-api
 */
export interface AuthSession {
  user: User | null;
  session: Session | null;
}

/**
 * Weak password warning from Supabase
 */
export interface WeakPasswordWarning {
  reason: string;
  suggestions: string[];
}

/**
 * Auth response with optional weak password warning
 */
export interface AuthResponseWithWeakPassword {
  user: User | null;
  session: Session | null;
  weakPassword?: WeakPasswordWarning;
}

// ============================================
// Notification Types
// ============================================

/**
 * Notification data payload
 * Can include ticket info, reminders, or custom data
 */
export interface NotificationData {
  type?: 'ticket_expiring' | 'show_reminder' | string;
  ticketId?: string;
  movieTitle?: string;
  showDate?: string;
  showTime?: string;
  [key: string]: unknown; // Allow additional properties
}

/**
 * Scheduled notification info from expo-notifications
 */
export type ScheduledNotificationInfo = Notifications.NotificationRequest;

/**
 * Notification received event
 */
export type NotificationReceived = Notifications.Notification;

/**
 * Notification response event (when user taps)
 */
export type NotificationResponse = Notifications.NotificationResponse;

/**
 * Notification listener subscription
 */
export type NotificationSubscription = Notifications.EventSubscription;

// ============================================
// Camera / Image Picker Types
// ============================================

/**
 * Image picker launch options
 * @see https://docs.expo.dev/versions/latest/sdk/imagepicker/
 */
export interface LaunchImageLibraryOptions {
  mediaTypes: ImagePicker.MediaTypeOptions;
  allowsEditing: boolean;
  aspect: [number, number];
  quality: number;
}

/**
 * Image picker result
 */
export interface ImagePickerResult {
  uri: string;
  width?: number;
  height?: number;
  type?: string;
  cancelled?: boolean;
}

// ============================================
// Push Token Types
// ============================================

/**
 * Push token stored in database
 */
export interface PushToken {
  id: string;
  userId: string;
  expoPushToken: string;
  platform: 'ios' | 'android';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Ticket Types
// ============================================

/**
 * Expired ticket information
 */
export interface ExpiredTicket {
  id: string;
  ticketId: string;
  userId: string;
  movieTitle: string;
  showDate: string;
  showTime: string;
  expirationDate: string;
  expiredAt: string;
}
