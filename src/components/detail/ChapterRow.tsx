// src/components/detail/ChapterRow.tsx
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Chapter } from '@/types/manga';

interface ChapterRowProps {
  chapter: Chapter;
  mangaId: number;
  isCurrent: boolean;
  isRead: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'Oggi';
  if (days === 1) return 'Ieri';
  if (days < 7) return `${days}g fa`;
  if (days < 30) return `${Math.floor(days / 7)}set fa`;
  if (days < 365) return `${Math.floor(days / 30)}m fa`;
  return d.toLocaleDateString('it-IT', { year: 'numeric', month: 'short' });
}

export function ChapterRow({ chapter, mangaId, isCurrent, isRead }: ChapterRowProps) {
  const numLabel = chapter.number === 'Oneshot' ? 'OS' : chapter.number;
  return (
    <Link
      to={`/reader/${mangaId}/${chapter.id}?page=1`}
      className={cn(
        'group grid grid-cols-[60px_1fr_auto_28px] gap-3.5 items-center px-3.5 py-2.5 rounded-md transition-colors relative',
        isCurrent && 'bg-[linear-gradient(90deg,rgb(var(--vermilion)/0.10),transparent_70%)]',
        !isCurrent && 'hover:bg-text-primary/[0.04]',
      )}
    >
      {isCurrent && (
        <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-vermilion rounded-r" aria-hidden />
      )}
      <span className={cn(
        'font-mono text-[12.5px] font-medium',
        isCurrent ? 'text-vermilion-d font-semibold' : isRead ? 'text-text-tertiary' : 'text-text-tertiary',
      )}>
        #{String(numLabel).padStart(3, '0')}
      </span>
      <div className="min-w-0">
        <div className={cn(
          'text-[14px] font-medium leading-[1.3] truncate',
          isCurrent && 'text-vermilion-d font-semibold',
          isRead && 'text-text-tertiary line-through decoration-text-primary/15',
        )}>
          Capitolo {chapter.number}{chapter.title ? ` — ${chapter.title}` : ''}
        </div>
        {chapter.volume && (
          <div className="text-[11px] text-text-tertiary mt-0.5">Vol. {chapter.volume}</div>
        )}
      </div>
      <div className={cn('text-[11.5px] font-mono whitespace-nowrap', isRead ? 'text-text-tertiary' : 'text-text-tertiary')}>
        {formatDate(chapter.publishAt)}
      </div>
      <div className={cn(
        'w-7 h-7 rounded-full grid place-items-center transition-colors',
        isCurrent ? 'text-vermilion' : 'text-text-tertiary group-hover:text-vermilion',
      )}>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
      </div>
    </Link>
  );
}
