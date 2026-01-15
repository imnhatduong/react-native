import { Href } from 'expo-router';

export const ROUTES = {
  // Main routes
  MOVIE_DETAILS: (id: string) => `/(main)/movies/${id}` as Href,
  CHECKOUT: '/(main)/booking/checkout' as Href,
  CINEMA: '/(main)/booking/cinema' as Href,
  TICKET_DETAILS: (id: string) => `/(main)/tickets/${id}` as Href,
  SEATS: '/(main)/booking/seats' as Href,
  CHECKOUT_SUCCESS: '/(main)/booking/checkout-success' as Href,

  // Profile routes
  PROFILE: '/(main)/profile' as Href,
  PROFILE_EDIT: '/(main)/profile/edit' as Href,
  PROFILE_CHANGE_PASSWORD: '/(main)/profile/change-password' as Href,

  // Auth routes
  LOGIN: '/(auth)/signin' as Href,
  SIGNUP: '/(auth)/signup' as Href,
  ONBOARDING: '/(auth)/onboarding' as Href,
  FORGOT_PASSWORD: '/(auth)/forgot-password' as Href,
  RESET_PASSWORD: '/(auth)/reset-password' as Href,
  CONFIRM_ACCOUNT: '/confirm-account' as Href,

  // Tab routes
  HOME: '/(main)/(tabs)' as Href,
  MY_TICKET: '/(main)/(tabs)/my-ticket' as Href,
  MY_WALLET: '/(main)/(tabs)/wallet' as Href,

  // Purchase routes
  PURCHASE_SUCCESS: '/(main)/purchase/purchase-success' as Href,
  TOP_UP: '/(main)/purchase/top-up' as Href,

  WELCOME: '/(main)/welcome' as Href,

  // Modal routes
  SEARCH: '/(main)/search' as Href,
} as const;
