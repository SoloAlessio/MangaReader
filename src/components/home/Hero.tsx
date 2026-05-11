// src/components/home/Hero.tsx
import { useNavigate, Link } from 'react-router-dom';
import { Play, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { lineRise } from '@/lib/motion';
import { useLibraryStore } from '@/store/libraryStore';
import { useManga } from '@/hooks/useManga';
import { useUiStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { HeroCovers } from './HeroCovers';
import { HeroMeta } from './HeroMeta';

export function Hero() {
  const navigate = useNavigate();
  const openSearch = useUiStore((s) => s.openSearch);
  const progress = useLibraryStore((s) => s.progress);
  const lastEntries = Object.entries(progress).sort(
    ([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt),
  );
  const lastMangaId = lastEntries[0]?.[0];
  const lastEntry = lastEntries[0]?.[1];
  const lastMangaIdNum = lastMangaId ? Number(lastMangaId) : undefined;
  const { data: lastManga } = useManga(
    Number.isFinite(lastMangaIdNum) ? lastMangaIdNum : undefined,
  );

  const onPrimary = () => {
    if (lastMangaId && lastEntry) {
      navigate(`/reader/${lastMangaId}/${lastEntry.lastChapterId}?page=${lastEntry.lastPage}`);
    } else {
      const firstShelf = document.getElementById('home-trending');
      firstShelf?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="relative mb-14">
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 bg-surface-1 border border-text-primary/[0.08] rounded-full text-xs text-text-secondary mb-[18px] font-medium"
      >
        <span className="bg-vermilion text-bg font-jp font-bold px-2.5 py-0.5 rounded-full text-[11px]">特集</span>
        <span>In primo piano · MangaWorld</span>
      </motion.div>

      <div className="flex flex-col lg:grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-stretch lg:items-center">
        <div className="order-2 lg:order-none">
          <motion.h1
            initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
            className="font-serif font-semibold text-[clamp(36px,6vw,84px)] leading-[0.94] -tracking-[0.035em] mb-5 text-text-primary"
          >
            <motion.span variants={lineRise} className="block">Le storie</motion.span>
            <motion.span variants={lineRise} className="block">
              <em className="not-italic font-medium text-vermilion font-serif italic">che camminano</em>
            </motion.span>
            <motion.span variants={lineRise} className="block">con te.</motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-[15px] sm:text-[17px] leading-[1.55] text-text-secondary max-w-[480px] mb-6 sm:mb-8"
          >
            Catalogo italiano completo da MangaWorld. Tutti i capitoli, dal primo all&apos;ultimo. Solo le pagine che vuoi leggere.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-3 mb-7 sm:mb-9"
          >
            <Button variant="primary" leftIcon={Play} onClick={onPrimary}>
              {lastManga && lastEntry
                ? `Riprendi da ${lastManga.title}`
                : 'Esplora il catalogo'}
            </Button>
            <Button variant="outline" leftIcon={Search} onClick={openSearch}>
              Cerca opere
            </Button>
            <Link to="/library">
              <Button variant="ghost">La mia libreria →</Button>
            </Link>
          </motion.div>

          <HeroMeta />
        </div>

        <div className="order-1 lg:order-none">
          <HeroCovers />
        </div>
      </div>
    </header>
  );
}
