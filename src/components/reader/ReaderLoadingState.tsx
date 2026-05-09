// src/components/reader/ReaderLoadingState.tsx
import { motion } from 'framer-motion';

export function ReaderLoadingState() {
  return (
    <div className="flex-1 grid place-items-center">
      <div className="text-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.4, ease: 'easeInOut', repeat: Infinity }}
          className="font-jp text-[80px] leading-none text-vermilion mb-4"
        >
          読
        </motion.div>
        <div className="font-mono text-sm text-white/60">Sto recuperando il capitolo…</div>
      </div>
    </div>
  );
}

interface ReaderErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ReaderErrorState({ message, onRetry }: ReaderErrorStateProps) {
  return (
    <div className="flex-1 grid place-items-center">
      <div className="text-center max-w-md px-6">
        <div className="font-jp text-[100px] leading-none text-vermilion mb-3">失</div>
        <h2 className="font-serif text-2xl text-white mb-2">Capitolo non disponibile</h2>
        <p className="text-white/60 text-sm mb-6">{message}</p>
        <button
          onClick={onRetry}
          className="px-5 py-2.5 rounded-full bg-vermilion text-white font-semibold text-sm hover:bg-vermilion-l transition-colors"
        >
          Riprova
        </button>
      </div>
    </div>
  );
}
