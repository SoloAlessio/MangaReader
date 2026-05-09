// src/components/library/LibraryCard.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { fadeUp } from '@/lib/motion';
import type { Manga } from '@/types/manga';

interface LibraryCardProps {
  manga: Manga;
  progress: number;       // 0..1
  status: 'reading' | 'completed' | 'unstarted';
}

const STATUS_LABEL: Record<LibraryCardProps['status'], string> = {
  reading: 'In corso',
  completed: 'Letto',
  unstarted: 'Da iniziare',
};

export function LibraryCard({ manga, progress, status }: LibraryCardProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link to={`/manga/${manga.id}`} className="group relative block transition-transform hover:-translate-y-1">
        <div className="relative w-full aspect-[2/3] rounded-md overflow-hidden shadow-card mb-3">
          <CoverImage manga={manga} size="md" className="absolute inset-0" />
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-text-primary/85 text-bg text-[10.5px] font-semibold rounded-full backdrop-blur tracking-[0.04em]">
            {status === 'reading' ? `${Math.round(progress * 100)}%` : STATUS_LABEL[status]}
          </span>
          {progress > 0 && (
            <div className="absolute bottom-0 inset-x-0 h-1 bg-black/30">
              <div className="h-full bg-vermilion" style={{ width: `${progress * 100}%` }} />
            </div>
          )}
        </div>
        <div className="font-serif font-semibold text-[15px] -tracking-[0.015em] leading-tight mb-0.5 truncate">
          {manga.title}
        </div>
        <div className="text-[11.5px] text-text-tertiary truncate">
          {manga.author}
        </div>
      </Link>
    </motion.div>
  );
}
