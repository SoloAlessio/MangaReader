// src/components/ui/Toast.tsx
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';

const AUTO_DISMISS_MS = 2400;

export function ToastViewport() {
  const toast = useUiStore((s) => s.toast);
  const dismiss = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-full bg-text-primary text-bg shadow-lift px-5 py-3 text-[13.5px] font-medium flex items-center gap-2.5 whitespace-nowrap max-w-[90vw]"
          >
            {toast.jp && (
              <span className="font-jp font-bold text-vermilion-l">{toast.jp}</span>
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
