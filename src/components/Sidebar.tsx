import { Ticket, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

export type View = 'tickets' | 'email';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

const navItems: { id: View; label: string; icon: typeof Ticket }[] = [
  { id: 'tickets', label: 'Tickets', icon: Ticket },
  { id: 'email', label: 'Gerador de Email', icon: Mail },
];

function NavButtons({
  currentView,
  onViewChange,
  className = '',
  showLabels = true,
}: SidebarProps & { showLabels?: boolean; className?: string }) {
  return (
    <>
      {navItems.map(({ id, label, icon: Icon }) => {
        const isActive = currentView === id;
        return (
          <motion.button
            key={id}
            type="button"
            onClick={() => onViewChange(id)}
            className={`
              flex items-center justify-center md:justify-start gap-2 md:gap-3 w-full min-w-0 py-2.5 px-3 rounded-lg
              transition-colors duration-200
              ${isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'}
              ${className}
            `}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            aria-current={isActive ? 'page' : undefined}
            aria-label={label}
          >
            <Icon className="w-5 h-5 shrink-0" aria-hidden />
            {showLabels && (
              <span className="hidden md:inline text-sm font-medium whitespace-nowrap" title={label}>
                {label}
              </span>
            )}
          </motion.button>
        );
      })}
    </>
  );
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <>
      {/* Desktop: barra lateral esquerda */}
      <aside
        className="hidden md:flex w-48 flex-col bg-white border-r border-slate-200 shrink-0 fixed left-0 top-0 bottom-0 z-20 overflow-hidden"
        aria-label="Navegação principal"
      >
        <div className="p-3 border-b border-slate-100 shrink-0 flex items-center justify-center gap-2">
          <img src="/favicon.png" alt="" className="w-7 h-7 object-contain" aria-hidden />
          <span className="text-slate-400 font-semibold text-xs tracking-wider">
            TF
          </span>
        </div>
        <nav className="flex-1 flex flex-col gap-1 p-2 pt-4 min-w-0 overflow-visible">
          <NavButtons currentView={currentView} onViewChange={onViewChange} showLabels />
        </nav>
      </aside>

      {/* Mobile: barra inferior (tabs) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-slate-200 safe-area-pb flex"
        aria-label="Navegação principal"
      >
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = currentView === id;
          return (
            <motion.button
              key={id}
              type="button"
              onClick={() => onViewChange(id)}
              className={`
                flex-1 flex flex-col items-center justify-center py-3 px-2 gap-1
                transition-colors duration-200
                ${isActive ? 'text-blue-600 bg-blue-50/50' : 'text-slate-500'}
              `}
              whileTap={{ scale: 0.96 }}
              aria-current={isActive ? 'page' : undefined}
              aria-label={label}
            >
              <Icon className="w-5 h-5" aria-hidden />
              <span className="text-xs font-medium">{label}</span>
            </motion.button>
          );
        })}
      </nav>
    </>
  );
}
