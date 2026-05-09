// src/components/detail/DetailHero.tsx
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Share2, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { CoverImage } from '@/components/ui/CoverImage';
import { useLibraryStore } from '@/store/libraryStore';
import { useToast } from '@/hooks/useToast';
import type { Manga } from '@/types/manga';

interface DetailHeroProps {
  manga: Manga;
  totalChapters: number;
  firstChapterId: string | null;
}

export function DetailHero({ manga, totalChapters, firstChapterId }: DetailHeroProps) {
  const navigate = useNavigate();
  const isInLibrary = useLibraryStore((s) => s.isInLibrary(manga.id));
  const toggleLib = useLibraryStore((s) => s.toggle);
  const progress = useLibraryStore((s) => s.progress[manga.id] ?? null);
  const { push } = useToast();

  const stamp = manga.jp[0] ?? manga.title[0] ?? '読';

  const onPrimary = () => {
    if (progress) {
      navigate(`/reader/${manga.id}/${progress.lastChapterId}?page=${progress.lastPage}`);
    } else if (firstChapterId) {
      navigate(`/reader/${manga.id}/${firstChapterId}?page=1`);
    }
  };

  const onToggleLibrary = () => {
    toggleLib(manga.id);
    if (isInLibrary) {
      push(`"${manga.title}" rimosso dalla libreria`);
    } else {
      push(`"${manga.title}" aggiunto alla libreria`, '本棚');
    }
  };

  return (
    <div className="relative grid md:grid-cols-[280px_1fr] gap-9 mb-11 pb-9 border-b border-dashed border-text-primary/[0.14]">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <CoverImage manga={manga} size="xl" rounded="rounded-lg" className="w-full md:w-[280px] h-[400px] shadow-lift" />
        <span className="absolute -top-3 -right-3 w-14 h-14 bg-vermilion text-bg rounded-lg grid place-items-center font-jp font-bold text-[26px] rotate-6 shadow-[0_6px_16px_-4px_rgb(var(--vermilion)/0.5)] z-[4]">
          {stamp}
        </span>
      </motion.div>

      <div className="flex flex-col pt-2">
        <div className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase mb-2.5">
          <span className="font-jp font-bold tracking-normal">{manga.genres[0] ?? '—'}</span>
          <span>·</span><span>{manga.year ?? '—'}</span>
          <span>·</span><span>{manga.status === 'ongoing' ? 'In corso' : manga.status === 'completed' ? 'Completato' : manga.status === 'hiatus' ? 'In pausa' : 'Cancellato'}</span>
        </div>

        {manga.jp && (
          <div className="font-jp font-medium text-base text-text-secondary mb-1 tracking-[0.02em]">
            {manga.jp}
          </div>
        )}

        <h1 className="font-serif text-[clamp(36px,4.4vw,56px)] font-semibold -tracking-[0.03em] leading-none mb-3 text-text-primary">
          {manga.title}
        </h1>

        <div className="text-[14.5px] text-text-secondary mb-[18px]">
          di <strong className="text-text-primary font-semibold">{manga.author}</strong>
          {manga.artist && manga.artist !== manga.author && <> · disegni <strong className="text-text-primary font-semibold">{manga.artist}</strong></>}
        </div>

        <div className="flex flex-wrap gap-7 mb-6 px-[22px] py-4 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
          {manga.ratingScore != null && (
            <div className="flex flex-col gap-0.5">
              <span className="font-serif text-[22px] font-semibold -tracking-[0.02em] text-vermilion">★ {manga.ratingScore.toFixed(1)}</span>
              <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Voto</span>
            </div>
          )}
          <div className="w-px bg-text-primary/10" />
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">{totalChapters}</span>
            <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Capitoli</span>
          </div>
          {manga.followedCount != null && (
            <>
              <div className="w-px bg-text-primary/10" />
              <div className="flex flex-col gap-0.5">
                <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">
                  {manga.followedCount.toLocaleString('it-IT')}
                </span>
                <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Follower</span>
              </div>
            </>
          )}
          <div className="w-px bg-text-primary/10" />
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">{manga.year ?? '—'}</span>
            <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Anno</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 mt-auto">
          <Button variant="primary" leftIcon={Play} onClick={onPrimary} disabled={!firstChapterId}>
            {progress ? `Continua dal Cap. ${progress.lastChapterId.slice(0, 4)}` : firstChapterId ? 'Inizia a leggere' : 'Nessun capitolo IT'}
          </Button>
          <Button
            variant="outline"
            leftIcon={isInLibrary ? Check : Plus}
            onClick={onToggleLibrary}
            className={isInLibrary ? 'bg-matcha text-bg border-matcha hover:!bg-matcha hover:!text-bg' : ''}
          >
            {isInLibrary ? 'Nella libreria' : 'Aggiungi alla libreria'}
          </Button>
          <IconButton icon={Share2} label="Condividi" />
          <IconButton icon={Download} label="Scarica capitolo" />
        </div>
      </div>
    </div>
  );
}
