/**
 * Ticket Layer Implementation
 *
 * This layer wraps the existing TicketsServiceEffect to enable dependency injection.
 * The original TicketsServiceEffect class remains unchanged and can still be used directly.
 */

import { Layer, Effect } from 'effect'
import { TicketService } from '../services'
import { TicketsServiceEffect } from '@/features/ticket/services/tickets.effect'

export const TicketServiceLive = Layer.effect(
  TicketService,
  Effect.gen(function* () {
    return {
      getTickets: (userId: string) => TicketsServiceEffect.getTickets(userId),
      getTicketsWithResilience: (userId: string) =>
        TicketsServiceEffect.getTicketsWithResilience(userId),
      getTicketById: (ticketId: string) =>
        TicketsServiceEffect.getTicketById(ticketId),
      getTicketByIdWithResilience: (ticketId: string) =>
        TicketsServiceEffect.getTicketByIdWithResilience(ticketId),
      validateTicket: (qrData: string) =>
        TicketsServiceEffect.validateTicket(qrData),
      validateTicketWithResilience: (qrData: string) =>
        TicketsServiceEffect.validateTicketWithResilience(qrData),
      getTicketsPaginated: (
        userId: string,
        page?: number,
        pageSize?: number,
      ) =>
        TicketsServiceEffect.getTicketsPaginated(userId, page, pageSize),
      getTicketsPaginatedWithResilience: (
        userId: string,
        page?: number,
        pageSize?: number,
      ) =>
        TicketsServiceEffect.getTicketsPaginatedWithResilience(
          userId,
          page,
          pageSize,
        ),
    } as const
  }),
)
