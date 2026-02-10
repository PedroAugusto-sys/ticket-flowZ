import { useState, useEffect } from 'react';
import { Copy, Sparkles, Plus, Settings2, Trash2, X, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { composeEmail, formatPrazoFromHours, type Approach } from '../config/emailTemplates';
import { useEmailTemplates } from '../hooks/useEmailTemplates';

const PLACEHOLDER_HINT = 'Use {nome}, {problema}. Opcional: [Prazo], [ID-Ticket].';

export function EmailGenerator() {
  const { templates, addTemplate, removeTemplate, resetToDefaults } = useEmailTemplates();
  const [nome, setNome] = useState('');
  const [problema, setProblema] = useState('');
  const [approach, setApproach] = useState<Approach>('tecnica');
  const [templateId, setTemplateId] = useState<string>(() => templates[0]?.id ?? '');
  const [prazoHoras, setPrazoHoras] = useState<number>(24);
  const [idTicket, setIdTicket] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newTecnica, setNewTecnica] = useState('');
  const [newHumana, setNewHumana] = useState('');

  const selectedTemplate = templates.find((t) => t.id === templateId) ?? templates[0];
  const showOptionalFields = approach === 'tecnica';

  // Mantém templateId válido quando a lista muda (remover, restaurar padrões)
  useEffect(() => {
    if (templates.length === 0) return;
    if (!templates.some((t) => t.id === templateId)) setTemplateId(templates[0].id);
  }, [templates, templateId]);

  const handleGenerate = () => {
    if (!selectedTemplate) return;
    const templateText = approach === 'tecnica' ? selectedTemplate.tecnica : selectedTemplate.humana;
    const prazoStr = prazoHoras > 0 ? formatPrazoFromHours(prazoHoras) : undefined;
    const text = composeEmail(nome, problema, templateText, prazoStr, idTicket.trim() ? idTicket : undefined);
    setOutput(text);
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback or ignore
    }
  };

  const handleAddTemplate = () => {
    const label = newLabel.trim();
    if (!label) return;
    const tecnica = newTecnica.trim() || 'Olá {nome}, informamos que {problema}.';
    const humana = newHumana.trim() || 'Oi, {nome}! Segue atualização sobre {problema}.';
    const newId = addTemplate({ label, tecnica, humana });
    setNewLabel('');
    setNewTecnica('');
    setNewHumana('');
    setAddFormOpen(false);
    if (newId) setTemplateId(newId);
  };

  const handleRemoveTemplate = (id: string) => {
    if (templates.length <= 1) return;
    if (window.confirm('Remover este template? Ele será perdido (exceto se restaurar padrões).')) {
      removeTemplate(id);
      if (templateId === id) setTemplateId(templates.find((t) => t.id !== id)?.id ?? templates[0].id);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h1 className="text-xl font-semibold text-slate-800">Gerador de Email</h1>
        <button
          type="button"
          onClick={() => setManageOpen((o) => !o)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            manageOpen ? 'bg-slate-200 text-slate-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
          aria-expanded={manageOpen}
          aria-controls="manage-templates"
        >
          <Settings2 className="w-4 h-4" aria-hidden />
          Gerenciar templates
        </button>
      </div>

      <AnimatePresence>
        {manageOpen && (
          <motion.section
            id="manage-templates"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-700">Templates salvos</h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={resetToDefaults}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restaurar padrões
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddFormOpen((o) => !o)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-500 hover:bg-blue-600"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Adicionar template
                  </button>
                </div>
              </div>
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {templates.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <span className="text-sm font-medium text-slate-800 truncate">{t.label}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTemplate(t.id)}
                      disabled={templates.length <= 1}
                      className="p-1.5 rounded text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 disabled:pointer-events-none"
                      aria-label={`Remover ${t.label}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>

              <AnimatePresence>
                {addFormOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="pt-4 border-t border-slate-200 space-y-3"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-slate-700">Novo template</span>
                      <button
                        type="button"
                        onClick={() => setAddFormOpen(false)}
                        className="p-1 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Fechar"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Nome da situação (ex.: Atraso na entrega)
                      </label>
                      <input
                        type="text"
                        value={newLabel}
                        onChange={(e) => setNewLabel(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Ex.: Agradecimento"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Texto abordagem técnica
                      </label>
                      <textarea
                        value={newTecnica}
                        onChange={(e) => setNewTecnica(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-y"
                        placeholder={"Prezado(a) {nome}, informamos que {problema}."}
                      />
                      <p className="text-xs text-slate-500 mt-0.5">{PLACEHOLDER_HINT}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">
                        Texto abordagem humana
                      </label>
                      <textarea
                        value={newHumana}
                        onChange={(e) => setNewHumana(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-y"
                        placeholder={"Oi, {nome}! Tudo bem? Sobre {problema}."}
                      />
                      <p className="text-xs text-slate-500 mt-0.5">{PLACEHOLDER_HINT}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleAddTemplate}
                        className="px-3 py-2 rounded-lg bg-blue-500 text-white text-sm font-medium hover:bg-blue-600"
                      >
                        Salvar template
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddFormOpen(false)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        <div>
          <label htmlFor="email-nome" className="block text-sm font-medium text-slate-700 mb-1">
            Nome do cliente
          </label>
          <input
            id="email-nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
            placeholder="Ex.: Maria Silva"
          />
        </div>

        <div>
          <label htmlFor="email-problema" className="block text-sm font-medium text-slate-700 mb-1">
            Problema central
          </label>
          <textarea
            id="email-problema"
            value={problema}
            onChange={(e) => setProblema(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-y"
            placeholder="Descreva o problema ou módulo afetado"
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">Tipo de abordagem</span>
          <div className="flex rounded-lg border border-slate-200 overflow-hidden bg-white p-0.5">
            {(['tecnica', 'humana'] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setApproach(a)}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                  approach === a ? 'bg-blue-500 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {a === 'tecnica' ? 'Técnica' : 'Humana'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="email-template" className="block text-sm font-medium text-slate-700 mb-1">
            Respostas prontas
          </label>
          <select
            id="email-template"
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {showOptionalFields && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label htmlFor="email-prazo" className="block text-sm font-medium text-slate-700 mb-1">
                Prazo estimado (horas)
              </label>
              <input
                id="email-prazo"
                type="number"
                min={1}
                step={1}
                value={prazoHoras || ''}
                onChange={(e) => setPrazoHoras(e.target.value === '' ? 0 : Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex.: 24"
              />
              {prazoHoras > 0 && (
                <p className="text-xs text-slate-500 mt-1">
                  No email: {formatPrazoFromHours(prazoHoras)}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="email-id-ticket" className="block text-sm font-medium text-slate-700 mb-1">
                ID do ticket
              </label>
              <div className="flex rounded-lg border border-slate-300 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
                <span className="flex items-center px-3 py-2 bg-slate-100 text-slate-600 border-r border-slate-300 rounded-l-lg text-sm font-medium">
                  #
                </span>
                <input
                  id="email-id-ticket"
                  type="text"
                  inputMode="numeric"
                  value={idTicket}
                  onChange={(e) => setIdTicket(e.target.value.replace(/^#/, ''))}
                  className="flex-1 min-w-0 px-3 py-2 rounded-r-lg focus:ring-0 focus:outline-none border-0"
                  placeholder="12345"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">O # é adicionado automaticamente no email.</p>
            </div>
          </motion.div>
        )}

        <motion.button
          type="button"
          onClick={handleGenerate}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors shadow-sm"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <Sparkles className="w-4 h-4" aria-hidden />
          Gerar Output
        </motion.button>
      </div>

      {output && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="email-output" className="text-sm font-medium text-slate-700">
              Resultado
            </label>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <Copy className="w-4 h-4" aria-hidden />
              {copied ? 'Copiado!' : 'Copiar'}
            </button>
          </div>
          <textarea
            id="email-output"
            readOnly
            value={output}
            rows={8}
            className="w-full px-3 py-3 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 resize-y font-sans text-sm"
          />
        </motion.div>
      )}
    </div>
  );
}
