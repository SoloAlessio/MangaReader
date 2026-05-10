// src/components/detail/ChapterList.tsx
import { useMemo, useState } from 'react';
import { ArrowDownNarrowWide, ArrowUpWideNarrow } from 'lucide-react';
import { ChapterRow } from './ChapterRow';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Chapter } from '@/types/manga';

interface ChapterListProps {
  chapters: Chapter[] | undefined;
  isLoading: boolean;
  mangaId: number;
  currentChapterId: string | null;     // resta string (chiave libraryStore)
}

export function ChapterList({ chapters, isLoading, mangaId, currentChapterId }: ChapterListProps) {
  const [order, setOrder] = useState<'desc' | 'asc'>('desc');

  const sorted = useMemo(() => {
    if (!chapters) return [];
    const sortedAsc = [...chapters].sort((a, b) =>
      Number(a.number || 0) - Number(b.number || 0),
    );
    return order === 'asc' ? sortedAsc : sortedAsc.reverse();
  }, [chapters, order]);

  const currentIdx = currentChapterId
    ? sorted.findIndex((c) => String(c.id) === currentChapterId)
    : -1;

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-1">
            章 · Capitoli
          </div>
          <h3 className="font-serif text-[22px] font-semibold -tracking-[0.02em]">
            {chapters?.length ?? 0} capitoli disponibili
          </h3>
        </div>
        <button
          onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium text-text-secondary bg-surface-1 border border-text-primary/[0.08] rounded-full hover:text-text-primary hover:border-text-primary/20"
        >
          {order === 'desc' ? <ArrowDownNarrowWide className="h-3.5 w-3.5" /> : <ArrowUpWideNarrow className="h-3.5 w-3.5" />}
          {order === 'desc' ? 'Più recenti' : 'Più vecchi'}
        </button>
      </div>

      <div className="flex flex-col gap-1 max-h-[540px] overflow-y-auto p-2 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-md" />)
        ) : sorted.length === 0 ? (
          <div className="p-6 text-center text-text-secondary text-sm">
            Nessun capitolo disponibile in italiano.
          </div>
        ) : (
          sorted.map((c, i) => (
            <ChapterRow
              key={c.id}
              chapter={c}
              mangaId={mangaId}
              isCurrent={String(c.id) === currentChapterId}
              isRead={currentIdx >= 0 && (order === 'desc' ? i > currentIdx : i < currentIdx)}
            />
          ))
        )}
      </div>
    </div>
  );
}
