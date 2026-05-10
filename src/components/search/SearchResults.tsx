// src/components/search/SearchResults.tsx
import { ChevronRight } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import { cn } from '@/lib/cn';
import type { Manga } from '@/types/manga';

interface SearchResultsProps {
  results: Manga[];
  query: string;
  isLoading: boolean;
  focusedIdx: number;
  onSelect: (m: Manga) => void;
  onHover: (idx: number) => void;
}

export function SearchResults({ results, query, isLoading, focusedIdx, onSelect, onHover }: SearchResultsProps) {
  if (query.trim() === '') {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-text-tertiary/70 mb-2">何</div>
        Inizia a digitare per cercare
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-vermilion mb-2 animate-pulse">読</div>
        Caricamento…
      </div>
    );
  }
  if (results.length === 0) {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-text-tertiary/70 mb-2">無</div>
        Nessun risultato per &ldquo;{query}&rdquo;
      </div>
    );
  }
  return (
    <div className="max-h-[420px] overflow-y-auto p-2">
      {results.map((m, i) => (
        <button
          key={m.id}
          onMouseEnter={() => onHover(i)}
          onClick={() => onSelect(m)}
          className={cn(
            'w-full grid grid-cols-[44px_1fr_auto] gap-3.5 items-center p-2 px-3 rounded-md text-left transition-colors',
            i === focusedIdx ? 'bg-vermilion/10' : 'hover:bg-vermilion/[0.07]',
          )}
        >
          <CoverImage manga={m} size="sm" className="w-11 h-[60px] rounded-sm shadow-paper" />
          <div className="min-w-0">
            <div className="font-serif font-semibold text-[15px] -tracking-[0.01em] leading-tight truncate">
              {m.title}
            </div>
            <div className="text-[11.5px] text-text-tertiary mt-0.5">
              {[m.jp, m.author, m.genres[0]].filter(Boolean).join(' · ')}
            </div>
          </div>
          <ChevronRight className={cn('h-4 w-4', i === focusedIdx ? 'text-vermilion' : 'text-text-tertiary')} />
        </button>
      ))}
    </div>
  );
}
