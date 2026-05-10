// src/components/reader/FocusExitButton.tsx
//
// Bottone flottante che appare SOLO quando focus mode è attivo.
// Risolve il problema 'come esco da focus se la top bar è nascosta?':
// resta sempre visibile in alto a destra, semi-trasparente.
import { Eye } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';

export function FocusExitButton() {
  const focus = useUiStore((s) => s.readerFocus);
  const toggle = useUiStore((s) => s.toggleFocus);

  return (
    <AnimatePresence>
      {focus && (
        <motion.button
          key="focus-exit"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={toggle}
          aria-label="Esci dalla modalità focus"
          title="Esci dalla modalità focus (F)"
          className="fixed top-5 right-5 z-50 inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white/90 hover:text-white text-sm font-medium transition-colors shadow-[0_4px_14px_rgba(0,0,0,0.5)]"
        >
          <Eye className="h-4 w-4" strokeWidth={2.2} />
          Esci dal focus
        </motion.button>
      )}
    </AnimatePresence>
  );
}
