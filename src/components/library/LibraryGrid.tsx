// src/components/library/LibraryGrid.tsx
import { motion } from 'framer-motion';
import { LibraryCard } from './LibraryCard';
import { stagger } from '@/lib/motion';
import { useChapterCountStore } from '@/store/chapterCountStore';
import type { Manga } from '@/types/manga';
import type { ProgressEntry } from '@/store/libraryStore';

export interface LibraryEntry {
  manga: Manga;
  progress: ProgressEntry | null;
}

interface LibraryGridProps { entries: LibraryEntry[] }

export function LibraryGrid({ entries }: LibraryGridProps) {
  const getCount = useChapterCountStore((s) => s.getCount);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger(0.04)}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5"
    >
      {entries.map((e) => {
        if (!e.progress) {
          return <LibraryCard key={e.manga.id} manga={e.manga} progress={0} status="unstarted" />;
        }

        const totalChapters = getCount(String(e.manga.id));
        const lastChapterNumber = parseFloat(e.progress.lastChapterNumber || '0');
        const isCompleted = totalChapters !== undefined && lastChapterNumber >= totalChapters - 1;
        const status = isCompleted ? ('completed' as const) : ('reading' as const);

        // Calcola percentuale: capitoli letti / capitoli totali
        const pct = totalChapters && totalChapters > 0
          ? Math.min(1, lastChapterNumber / totalChapters)
          : 0;

        return <LibraryCard key={e.manga.id} manga={e.manga} progress={pct} status={status} />;
      })}
    </motion.div>
  );
}
