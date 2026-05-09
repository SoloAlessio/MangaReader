// src/components/reader/ReaderPage.tsx — singola pagina con animazione
import { useState } from 'react';
import { motion } from 'framer-motion';
import { pageTurnVariants, reducedMotionFade, ease } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { ReadingDirection } from '@/types/manga';
import { Skeleton } from '@/components/ui/Skeleton';
import { RefreshCw } from 'lucide-react';

interface ReaderPageProps {
  url: string;
  pageNumber: number;
  direction: ReadingDirection;
  zoom: number;
  onReload: () => void;
}

export function ReaderPage({ url, pageNumber, direction, zoom, onReload }: ReaderPageProps) {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const variants = reduced ? reducedMotionFade : (pageTurnVariants as never);

  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      style={{ scale: zoom, transformStyle: 'preserve-3d' }}
      transition={{ duration: 0.45, ease }}
      className="absolute inset-0 grid place-items-center px-4"
    >
      {state === 'error' ? (
        <div className="bg-[#FBF4E6] dark:bg-surface-2 rounded-lg p-8 text-center max-w-sm">
          <div className="font-jp text-6xl text-vermilion mb-3">失</div>
          <div className="text-text-primary text-sm mb-4">Pagina non disponibile</div>
          <button
            onClick={() => { setState('loading'); onReload(); }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-vermilion text-bg text-sm font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Ricarica
          </button>
        </div>
      ) : (
        <>
          {state === 'loading' && (
            <Skeleton className="w-full max-w-[600px] aspect-[2/3] max-h-[86vh] absolute" rounded="md" />
          )}
          <img
            src={url}
            alt={`Pagina ${pageNumber}`}
            onLoad={() => setState('loaded')}
            onError={() => setState('error')}
            className={`max-h-[86vh] max-w-full w-auto h-auto rounded-md shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7),0_12px_24px_-8px_rgba(0,0,0,0.5)] transition-opacity duration-300 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
            draggable={false}
          />
        </>
      )}
    </motion.div>
  );
}
