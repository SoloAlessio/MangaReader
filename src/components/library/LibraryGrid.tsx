// src/components/library/LibraryGrid.tsx
import { motion } from 'framer-motion';
import { LibraryCard } from './LibraryCard';
import { stagger } from '@/lib/motion';
import type { Manga } from '@/types/manga';
import type { ProgressEntry } from '@/store/libraryStore';

export interface LibraryEntry {
  manga: Manga;
  progress: ProgressEntry | null;
}

interface LibraryGridProps { entries: LibraryEntry[] }

export function LibraryGrid({ entries }: LibraryGridProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger(0.04)}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5"
    >
      {entries.map((e) => {
        const status = !e.progress
          ? 'unstarted' as const
          : 'reading' as const; // we don't know the total chapters → cap at 'reading'
        const pct = e.progress ? Math.min(1, e.progress.lastPage / 100) : 0;
        return <LibraryCard key={e.manga.id} manga={e.manga} progress={pct} status={status} />;
      })}
    </motion.div>
  );
}
