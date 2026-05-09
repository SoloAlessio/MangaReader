// src/components/home/NewItem.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { fadeUp } from '@/lib/motion';
import type { Manga, Chapter } from '@/types/manga';

interface NewItemProps { manga: Manga; chapter: Chapter }

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `${m}m fa`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h fa`;
  const dd = Math.floor(h / 24);
  if (dd < 7) return `${dd}g fa`;
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
}

export function NewItem({ manga, chapter }: NewItemProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link
        to={`/manga/${manga.id}`}
        className="grid grid-cols-[60px_1fr_auto] gap-3.5 p-3 pl-3 pr-4 bg-surface-1 rounded-md border border-text-primary/[0.05] items-center hover:bg-surface-2 hover:border-text-primary/10 hover:translate-x-0.5 transition-all"
      >
        <CoverImage manga={manga} size="sm" className="w-[60px] h-[80px] shadow-paper rounded-sm" />
        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold text-vermilion tracking-[0.08em] uppercase mb-0.5">
            Nuovo capitolo
          </div>
          <div className="font-serif font-semibold text-[15px] -tracking-[0.015em] leading-tight truncate">
            {manga.title}
          </div>
          <div className="text-xs text-text-secondary mt-0.5">Cap. {chapter.number}</div>
        </div>
        <div className="text-[11px] text-text-tertiary font-mono whitespace-nowrap">
          {formatRelative(chapter.publishAt)}
        </div>
      </Link>
    </motion.div>
  );
}
