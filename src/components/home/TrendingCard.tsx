// src/components/home/TrendingCard.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import type { Manga } from '@/types/manga';
import { fadeUp } from '@/lib/motion';

const RANK_TONES = [
  'bg-vermilion text-bg border-vermilion',
  'bg-gold text-bg border-gold',
  'bg-matcha text-bg border-matcha',
];

interface TrendingCardProps { manga: Manga; rank: number }

export function TrendingCard({ manga, rank }: TrendingCardProps) {
  const tone = RANK_TONES[rank] ?? 'bg-surface-1 text-text-primary border-vermilion';
  return (
    <motion.div variants={fadeUp}>
      <Link to={`/manga/${manga.id}`} className="group block relative transition-transform hover:-translate-y-1.5">
        <div className="relative w-full aspect-[2/3] rounded-md shadow-paper overflow-hidden mb-3 transition-shadow group-hover:shadow-lift">
          <span className={`absolute -top-2 -left-2 z-10 grid place-items-center w-9 h-9 rounded-full border-2 font-serif font-bold text-base shadow-paper ${tone}`}>
            {rank + 1}
          </span>
          <CoverImage manga={manga} size="md" className="absolute inset-0" />
        </div>
        <div className="px-1">
          <div className="font-serif font-semibold text-[15.5px] leading-tight -tracking-[0.015em] mb-1">
            {manga.title}
          </div>
          <div className="flex items-center gap-2 text-[11.5px] text-text-tertiary">
            {manga.ratingScore != null && (
              <>
                <span className="text-vermilion font-semibold">★ {manga.ratingScore.toFixed(1)}</span>
                <span className="w-[3px] h-[3px] bg-text-tertiary rounded-full" />
              </>
            )}
            <span>{manga.genres[0] ?? '—'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
