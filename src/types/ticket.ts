export type TicketStatus = 'aberto' | 'pendente' | 'resolvido';
export type TicketPriority = 'baixa' | 'media' | 'alta';

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
}
