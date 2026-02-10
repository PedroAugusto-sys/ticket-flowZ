# TicketFlow & MailGen

SPA React + Tailwind para gestão de tickets (CRUD em localStorage) e gerador de e-mails low-code.

## Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS v4
- Lucide React (ícones)
- Framer Motion (animações)

## Desenvolvimento

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`.

## Build

```bash
npm run build
```

Saída em `dist/`.

## Funcionalidades

- **Tickets:** lista, filtro por status (Aberto, Pendente, Resolvido), criar/editar/excluir, alterar status. Dados em `localStorage` (chave `ticketflow-tickets`).
- **Gerador de Email:** nome do cliente, problema, tipo de abordagem (Técnica / Humana), respostas prontas (dropdown com templates). **Gerenciar templates:** adicionar novos templates pelo frontend (nome da situação + texto técnico e humano), remover templates e restaurar padrões. Templates customizados são salvos em `localStorage` (chave `ticketflow-email-templates`). Botão gerar e copiar resultado.

## Estrutura

```
src/
  components/   Sidebar, TicketList, EmailGenerator
  config/       emailTemplates.ts (DEFAULT_EMAIL_TEMPLATES, composeEmail)
  hooks/        useLocalStorage.ts, useEmailTemplates.ts
  types/        ticket.ts
  App.tsx, main.tsx, index.css
```

Para alterar os templates iniciais, edite `DEFAULT_EMAIL_TEMPLATES` em `src/config/emailTemplates.ts`. Novos templates podem ser adicionados pela interface em "Gerenciar templates" e ficam salvos no navegador.
