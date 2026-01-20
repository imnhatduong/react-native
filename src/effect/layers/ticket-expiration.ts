/**
 * Ticket Expiration Layer Implementation
 *
 * This layer wraps the existing TicketExpirationServiceEffect to enable dependency injection.
 * The original TicketExpirationServiceEffect class remains unchanged and can still be used directly.
 */

import type { ExpiredTicket } from '@/effect/types/common';
import { TicketExpirationServiceEffect } from '@/features/ticket/services/ticketExpiration.effect';
import { Effect, Layer } from 'effect';
import { TicketExpirationService } from '../services';

// Helper function to map raw ticket data to ExpiredTicket
const toExpiredTicket = (ticket: {
  id: string;
  created_at: string | null;
  booking: {
    user_id: string;
    showtime: {
      show_date: string;
      show_time: string;
      movie: {
        title: string;
      };
    };
  };
}): ExpiredTicket => {
  return {
    id: ticket.id,
    ticketId: ticket.id,
    userId: ticket.booking.user_id,
    movieTitle: ticket.booking.showtime.movie.title,
    showDate: ticket.booking.showtime.show_date,
    showTime: ticket.booking.showtime.show_time,
    expirationDate: ticket.created_at ?? '',
    expiredAt: ticket.created_at ?? '',
  };
};

export const TicketExpirationServiceLive = Layer.effect(
  TicketExpirationService,
  Effect.gen(function* () {
    return {
      checkAndExpireTickets: () =>
        TicketExpirationServiceEffect.checkAndExpireTickets(),
      checkAndExpireTicketsWithResilience: () =>
        TicketExpirationServiceEffect.checkAndExpireTicketsWithResilience(),
      checkTicketStatus: (ticketId: string) =>
        TicketExpirationServiceEffect.checkTicketStatus(ticketId),
      checkTicketStatusWithResilience: (ticketId: string) =>
        TicketExpirationServiceEffect.checkTicketStatusWithResilience(ticketId),
      getExpiredTickets: (userId: string) =>
        Effect.map(
          TicketExpirationServiceEffect.getExpiredTickets(userId),
          tickets => tickets.map(toExpiredTicket),
        ),
      getExpiredTicketsWithResilience: (userId: string) =>
        Effect.map(
          TicketExpirationServiceEffect.getExpiredTicketsWithResilience(userId),
          tickets => tickets.map(toExpiredTicket),
        ),
      startPeriodicCheck: (intervalMinutes?: number) =>
        Effect.sync(() =>
          TicketExpirationServiceEffect.startPeriodicCheck(intervalMinutes),
        ),
      stopPeriodicCheck: (interval: NodeJS.Timeout) =>
        Effect.sync(() =>
          TicketExpirationServiceEffect.stopPeriodicCheck(interval),
        ),
    } as const;
  }),
);
