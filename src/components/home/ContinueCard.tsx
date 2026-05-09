// src/components/home/ContinueCard.tsx
//
// La home non conosce il totale capitoli per ogni manga, quindi non
// mostriamo una "% letta" finta. Mostriamo invece capitolo + pagina
// raggiunti, e una barra che rappresenta visivamente la presenza di
// progresso (riempita ~80% sempre, decorativa).
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import type { Manga } from '@/types/manga';
import { fadeUp } from '@/lib/motion';

interface ContinueCardProps {
  manga: Manga;
  chapterId: string;
  chapterNumber: string;
  page: number;
  lastReadLabel: string;
}

export function ContinueCard({ manga, chapterId, chapterNumber, page, lastReadLabel }: ContinueCardProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link
        to={`/reader/${manga.id}/${chapterId}?page=${page}`}
        className="group grid grid-cols-[100px_1fr] gap-[18px] p-4 bg-surface-1 rounded-lg border border-text-primary/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-card hover:border-text-primary/10 relative overflow-hidden"
      >
        <CoverImage manga={manga} size="md" className="w-[100px] h-[140px] shadow-paper rounded-md" />
        <div className="flex flex-col justify-between min-w-0">
          <div>
            <div className="text-[11px] text-vermilion font-semibold tracking-[0.08em] uppercase mb-1">
              {lastReadLabel}
            </div>
            <div className="font-serif text-[19px] font-semibold -tracking-[0.02em] leading-[1.2] truncate">
              {manga.title}
            </div>
            <div className="text-[13px] text-text-secondary mt-1 truncate">
              Cap. {chapterNumber} · pag. {page} · {manga.author}
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-1 bg-text-primary/10 rounded-full overflow-hidden">
              <div className="h-full w-[80%] bg-[linear-gradient(90deg,rgb(var(--vermilion)),rgb(var(--gold)))] rounded-full" aria-hidden />
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-vermilion">
              Continua <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" strokeWidth={2.4} />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
