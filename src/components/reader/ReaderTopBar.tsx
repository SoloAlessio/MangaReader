// src/components/reader/ReaderTopBar.tsx
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';
import { ZoomControls } from './ZoomControls';
import { DirectionToggle } from './DirectionToggle';
import { FocusToggle } from './FocusToggle';
import { FullscreenToggle } from './FullscreenToggle';
import type { ReadingDirection } from '@/types/manga';

interface ReaderTopBarProps {
  title: string;
  chapterLabel: string;
  effectiveDirection: ReadingDirection;
}

export function ReaderTopBar({ title, chapterLabel, effectiveDirection }: ReaderTopBarProps) {
  const navigate = useNavigate();
  const focus = useUiStore((s) => s.readerFocus);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: focus ? -100 : 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: focus ? 0 : 0.2 }}
      className="relative z-10 flex items-center gap-4 px-6 py-4 sm:px-7"
    >
      <button
        onClick={() => navigate(-1)}
        aria-label="Torna al manga"
        className="h-10 w-10 rounded-full grid place-items-center bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
      </button>

      <div className="flex-1 min-w-0">
        <div className="font-serif font-semibold text-[15px] sm:text-[18px] -tracking-[0.015em] text-white truncate">{title}</div>
        <div className="text-[11px] sm:text-[12.5px] text-white/60 truncate">{chapterLabel}</div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-white/[0.06] backdrop-blur-md rounded-full">
        <ZoomControls />
        <div className="w-px h-5 bg-white/10 mx-1" />
        <DirectionToggle effective={effectiveDirection} />
        <FocusToggle />
        <FullscreenToggle />
      </div>
    </motion.header>
  );
}
