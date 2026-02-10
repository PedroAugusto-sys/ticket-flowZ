import { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Ticket, TicketStatus, TicketPriority } from '../types/ticket';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'aberto', label: 'Aberto' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'resolvido', label: 'Resolvido' },
];

const PRIORITY_OPTIONS: { value: TicketPriority; label: string }[] = [
  { value: 'baixa', label: 'Baixa' },
  { value: 'media', label: 'Média' },
  { value: 'alta', label: 'Alta' },
];

const emptyForm = {
  subject: '',
  description: '',
  priority: 'media' as TicketPriority,
};

export function TicketList() {
  const [tickets, setTickets] = useLocalStorage();
  const [filter, setFilter] = useState<TicketStatus | 'todos'>('todos');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filtered = filter === 'todos' ? tickets : tickets.filter((t) => t.status === filter);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const openEdit = (t: Ticket) => {
    setEditingId(t.id);
    setForm({
      subject: t.subject,
      description: t.description,
      priority: t.priority,
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const save = () => {
    const subject = form.subject.trim();
    if (!subject) return;
    if (editingId) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? { ...t, ...form, subject, description: form.description.trim() }
            : t
        )
      );
    } else {
      setTickets((prev) => [
        ...prev,
        {
          id: generateId(),
          subject,
          description: form.description.trim(),
          priority: form.priority,
          status: 'aberto' as TicketStatus,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    closeForm();
  };

  const remove = (id: string) => {
    if (window.confirm('Excluir este ticket?')) {
      setTickets((prev) => prev.filter((t) => t.id !== id));
      if (editingId === id) closeForm();
    }
  };

  const updateStatus = (id: string, status: TicketStatus) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Tickets</h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white">
            {(['todos', ...STATUS_OPTIONS.map((s) => s.value)] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === value
                    ? 'bg-blue-500 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {value === 'todos' ? 'Todos' : STATUS_OPTIONS.find((s) => s.value === value)?.label}
              </button>
            ))}
          </div>
          <motion.button
            type="button"
            onClick={openNew}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" aria-hidden />
            Novo ticket
          </motion.button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isFormOpen ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-slate-800">
                {editingId ? 'Editar ticket' : 'Novo ticket'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="ticket-subject" className="block text-sm font-medium text-slate-700 mb-1">
                  Assunto
                </label>
                <input
                  id="ticket-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                  placeholder="Resumo do problema"
                />
              </div>
              <div>
                <label htmlFor="ticket-description" className="block text-sm font-medium text-slate-700 mb-1">
                  Descrição
                </label>
                <textarea
                  id="ticket-description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-y"
                  placeholder="Detalhes do ticket"
                />
              </div>
              <div>
                <label htmlFor="ticket-priority" className="block text-sm font-medium text-slate-700 mb-1">
                  Prioridade
                </label>
                <select
                  id="ticket-priority"
                  value={form.priority}
                  onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TicketPriority }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  {PRIORITY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={save}
                className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ul className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.li
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200"
            >
              Nenhum ticket {filter !== 'todos' ? 'com este status' : ''}.
            </motion.li>
          ) : (
            filtered.map((ticket) => (
              <motion.li
                key={ticket.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-800 truncate">{ticket.subject}</h3>
                    {ticket.description && (
                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">
                        {ticket.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          ticket.status === 'resolvido'
                            ? 'bg-green-100 text-green-800'
                            : ticket.status === 'pendente'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {STATUS_OPTIONS.find((s) => s.value === ticket.status)?.label}
                      </span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-600">
                        {PRIORITY_OPTIONS.find((p) => p.value === ticket.priority)?.label}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={ticket.status}
                      onChange={(e) => updateStatus(ticket.id, e.target.value as TicketStatus)}
                      className="text-sm rounded-lg border border-slate-300 px-2 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none"
                      aria-label="Alterar status"
                    >
                      {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => openEdit(ticket)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                      aria-label="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(ticket.id)}
                      className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.li>
            ))
          )}
        </AnimatePresence>
      </ul>
    </div>
  );
}
