import { useState, useEffect, useCallback } from 'react';
import type { Ticket } from '../types/ticket';

const STORAGE_KEY = 'ticketflow-tickets';

function readFromStorage(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeToStorage(items: Ticket[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function useLocalStorage() {
  const [tickets, setTickets] = useState<Ticket[]>(() => readFromStorage());

  useEffect(() => {
    writeToStorage(tickets);
  }, [tickets]);

  const setTicketsAndPersist = useCallback((updater: Ticket[] | ((prev: Ticket[]) => Ticket[])) => {
    setTickets((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  }, []);

  return [tickets, setTicketsAndPersist] as const;
}
