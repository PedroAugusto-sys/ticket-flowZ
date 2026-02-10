import { useState, useEffect, useCallback } from 'react';
import type { EmailTemplate } from '../config/emailTemplates';
import { DEFAULT_EMAIL_TEMPLATES } from '../config/emailTemplates';

const STORAGE_KEY = 'ticketflow-email-templates';

function slugify(label: string): string {
  return label
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'template';
}

/** Mescla os padrões com o que está no localStorage: sempre inclui todos os defaults e preserva customizados/edições. */
function readFromStorage(): EmailTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const defaultIds = new Set(DEFAULT_EMAIL_TEMPLATES.map((t) => t.id));
    const merged: EmailTemplate[] = [...DEFAULT_EMAIL_TEMPLATES];

    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const t of parsed) {
          if (!t || typeof t.id !== 'string') continue;
          if (defaultIds.has(t.id)) {
            const i = merged.findIndex((m) => m.id === t.id);
            if (i >= 0) merged[i] = { ...merged[i], ...t };
          } else {
            merged.push(t);
          }
        }
      }
    }
    return merged;
  } catch {
    return [...DEFAULT_EMAIL_TEMPLATES];
  }
}

function writeToStorage(templates: EmailTemplate[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // ignore
  }
}

export function useEmailTemplates() {
  const [templates, setTemplates] = useState<EmailTemplate[]>(() => readFromStorage());

  useEffect(() => {
    writeToStorage(templates);
  }, [templates]);

  const addTemplate = useCallback(
    (template: Omit<EmailTemplate, 'id'> | EmailTemplate) => {
      const id =
        'id' in template && template.id
          ? template.id
          : `${slugify(template.label)}_${Date.now().toString(36)}`;
      const newTemplate: EmailTemplate = {
        id,
        label: template.label,
        tecnica: template.tecnica,
        humana: template.humana,
      };
      setTemplates((prev) => {
        if (prev.some((t) => t.id === id)) return prev;
        return [...prev, newTemplate];
      });
      return id;
    },
    []
  );

  const updateTemplate = useCallback((id: string, updates: Partial<Omit<EmailTemplate, 'id'>>) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  const removeTemplate = useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const resetToDefaults = useCallback(() => {
    setTemplates([...DEFAULT_EMAIL_TEMPLATES]);
  }, []);

  return { templates, addTemplate, updateTemplate, removeTemplate, resetToDefaults };
}
