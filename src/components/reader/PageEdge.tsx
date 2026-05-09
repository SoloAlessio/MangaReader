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
        whileHover={!disabled ? { scale: 1.1, backgroundColor: 'rgb(231 106 63 / 0.4)' } : {}}
        transition={{ duration: 0.3 }}
        className={cn(
          'w-[50px] h-[50px] rounded-full grid place-items-center bg-white/[0.05] border border-white/[0.08] backdrop-blur-md',
          'font-jp font-bold text-[26px] text-transparent',
          !disabled && 'group-hover:text-bg group-hover:border-vermilion',
        )}
      >
        {label}
      </motion.span>
    </button>
  );
}
