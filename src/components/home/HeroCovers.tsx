// src/components/home/HeroCovers.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';
import { useTrending } from '@/hooks/useTrending';
import { FEATURED_IDS, FEATURED_STAMPS } from '@/data/featuredHero';
import type { Manga } from '@/types/manga';

const POSITIONS = [
  { className: 'w-[240px] h-[340px] top-[60px] left-0',     rot: -10, z: 'z-20' },
  { className: 'w-[260px] h-[360px] top-[30px] left-[160px]', rot:   4, z: 'z-30' },
  { className: 'w-[220px] h-[320px] top-[100px] left-[350px]', rot:  11, z: 'z-10' },
];

export function HeroCovers() {
  const featured = useMangaCatalog({ ids: FEATURED_IDS }, FEATURED_IDS.length > 0);
  const trending = useTrending(3);

  // fallback: se i FEATURED_IDS non tornano nulla (es. non disponibili in IT), usa top trending
  const list: Manga[] =
    featured.data && featured.data.data.length > 0
      ? featured.data.data.slice(0, 3)
      : (trending.data ?? []).slice(0, 3);

  if (!list.length) return null;

  return (
    <div className="relative h-[280px] md:h-[360px] lg:h-[460px] [perspective:1200px] overflow-hidden">
      <div className="absolute inset-0 origin-top-left scale-[0.55] md:scale-[0.72] lg:scale-100 w-[600px]">
        {list.map((m, i) => {
          const pos = POSITIONS[i] ?? POSITIONS[0]!;
          const stamp = FEATURED_STAMPS[i] ?? m.jp[0] ?? '読';
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 40, rotate: pos.rot, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, rotate: pos.rot, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -12, rotate: 0, scale: 1.03, zIndex: 50 }}
              className={`absolute ${pos.className} ${pos.z} rounded-lg shadow-lift overflow-visible cursor-pointer`}
            >
              <Link to={`/manga/${m.id}`} className="block relative h-full w-full rounded-lg overflow-hidden">
                <CoverImage manga={m} size="lg" rounded="rounded-lg" className="absolute inset-0" priority={i === 0} />
                <span className="absolute top-3.5 right-3.5 w-9 h-9 bg-vermilion text-bg rounded-md grid place-items-center font-jp font-bold text-lg rotate-6 shadow-[0_2px_6px_rgb(var(--vermilion)/0.35)]">
                  {stamp}
                </span>
              </Link>
            </motion.div>
          );
        })}

        <div className="absolute -top-8 right-5 w-[180px] h-[180px] border border-dashed border-text-primary/20 rounded-full animate-spin-slow pointer-events-none" />
        <div className="absolute bottom-8 left-14 w-20 h-px bg-vermilion -rotate-3 opacity-70" />
        <div className="absolute bottom-0 -right-2.5 font-jp font-black text-[110px] leading-none -tracking-[0.05em] text-surface-2 pointer-events-none select-none">
          物語
        </div>
      </div>
    </div>
  );
}
