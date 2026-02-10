import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar, type View } from './components/Sidebar';
import { TicketList } from './components/TicketList';
import { EmailGenerator } from './components/EmailGenerator';

function App() {
  const [currentView, setCurrentView] = useState<View>('tickets');

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main
        className="flex-1 pt-4 pb-20 md:pb-0 md:pl-48 min-h-screen overflow-auto"
        role="main"
      >
        <AnimatePresence mode="wait">
          {currentView === 'tickets' ? (
            <motion.div
              key="tickets"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <TicketList />
            </motion.div>
          ) : (
            <motion.div
              key="email"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
            >
              <EmailGenerator />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
