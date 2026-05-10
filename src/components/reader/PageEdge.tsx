// src/components/reader/PageEdge.tsx
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface PageEdgeProps {
  side: 'left' | 'right';
  label: '次' | '前';
  disabled: boolean;
  onClick: () => void;
}

export function PageEdge({ side, label, disabled, onClick }: PageEdgeProps) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      aria-label={label === '次' ? 'Pagina successiva' : 'Pagina precedente'}
      disabled={disabled}
      className={cn(
        'absolute top-0 bottom-0 z-[4] grid place-items-center group',
        'w-[18%] sm:w-[18%] max-sm:w-[24%]',
        side === 'left'  ? 'left-0  cursor-w-resize' : 'right-0 cursor-e-resize',
        disabled && 'opacity-40 cursor-default',
      )}
    >
      <motion.span
        whileHover={!disabled ? { scale: 1.12, backgroundColor: 'rgb(231 106 63 / 0.55)' } : {}}
        transition={{ duration: 0.25 }}
        className={cn(
          'w-[56px] h-[56px] rounded-full grid place-items-center backdrop-blur-md transition-colors',
          'bg-white/20 border border-white/40 shadow-[0_4px_14px_rgba(0,0,0,0.5)]',
          // text-white per essere theme-independent (il reader è sempre su sfondo nero)
          'font-jp font-bold text-[28px] text-white/85',
          !disabled && 'group-hover:text-white group-hover:border-vermilion',
        )}
      >
        {label}
      </motion.span>
    </button>
  );
}
