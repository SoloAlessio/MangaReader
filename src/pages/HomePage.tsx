// src/pages/HomePage.tsx
import { Link, useSearchParams } from 'react-router-dom';
import { Hero } from '@/components/home/Hero';
import { Shelf, ShelfGrid } from '@/components/home/Shelf';
import { ContinueCard } from '@/components/home/ContinueCard';
import { TrendingCard } from '@/components/home/TrendingCard';
import { NewItem } from '@/components/home/NewItem';
import { GenreCard } from '@/components/home/GenreCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { WorkInProgress } from '@/components/home/WorkInProgress';
import { useTrending } from '@/hooks/useTrending';
import { useNewReleases } from '@/hooks/useNewReleases';
import { useLibraryStore } from '@/store/libraryStore';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';

const GENRES = [
  { kanji: '戦', name: 'Action',         count: 412, bg: 'bg-[linear-gradient(135deg,#FFE7DD,#FFCBB7)] dark:bg-[linear-gradient(135deg,#3a1a10,#5a2818)]', kanjiBg: 'bg-vermilion' },
  { kanji: '恋', name: 'Romance',        count: 268, bg: 'bg-[linear-gradient(135deg,#FCE4E8,#F4C8D2)] dark:bg-[linear-gradient(135deg,#3a1a25,#5a2535)]', kanjiBg: 'bg-[#C45878]' },
  { kanji: '謎', name: 'Mystery',        count: 187, bg: 'bg-[linear-gradient(135deg,#DDE3F0,#BFCAE2)] dark:bg-[linear-gradient(135deg,#1a2238,#2a3050)]', kanjiBg: 'bg-indigo' },
  { kanji: '日', name: 'Slice of Life',  count: 324, bg: 'bg-[linear-gradient(135deg,#E5EDD8,#C4D5A8)] dark:bg-[linear-gradient(135deg,#1f2a18,#2f4028)]', kanjiBg: 'bg-matcha' },
  { kanji: '怖', name: 'Horror',         count:  96, bg: 'bg-[linear-gradient(135deg,#DAD2C4,#B5A88F)] dark:bg-[linear-gradient(135deg,#2a2418,#3a3022)]', kanjiBg: 'bg-[#4A3E30]' },
  { kanji: '幻', name: 'Fantasy',        count: 301, bg: 'bg-[linear-gradient(135deg,#E5DDF0,#C8B8E0)] dark:bg-[linear-gradient(135deg,#1f1a2a,#2f2540)]', kanjiBg: 'bg-[#6A4A95]' },
];

const RECENT_LABELS: Record<number, string> = { 0: 'Oggi', 1: 'Ieri', 2: '2 giorni fa', 3: '3 giorni fa' };

export default function HomePage() {
  const [params] = useSearchParams();
  const trending = useTrending(5);
  const newRel = useNewReleases(6);
  const progressMap = useLibraryStore((s) => s.progress);

  const continueIds: number[] = Object.entries(progressMap)
    .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4)
    .map(([id]) => parseInt(id, 10))
    .filter((n) => Number.isFinite(n));

  const continueCatalog = useMangaCatalog(
    { ids: continueIds },
    continueIds.length > 0,
  );

  const section = params.get('trending') !== null ? 'trending'
    : params.get('new') !== null ? 'new'
    : params.get('history') !== null ? 'history'
    : null;

  if (section === 'trending') {
    return <WorkInProgress title="Tendenze" description="Le manga più lette al momento" emoji="🔥" />;
  }
  if (section === 'new') {
    return <WorkInProgress title="Nuove uscite" description="I capitoli più recenti" emoji="✨" />;
  }
  if (section === 'history') {
    return <WorkInProgress title="Cronologia" description="Quello che hai letto di recente" emoji="📖" />;
  }
  const continueData = continueCatalog.data?.data ?? [];

  return (
    <div className="px-4 sm:px-6 md:px-9 py-6 sm:py-7 md:py-9 max-w-[1280px] mx-auto">
      <Hero />

      <Shelf
        eyebrow="続き · Continua"
        title="Stai leggendo"
        more={<Link to="/library" className="text-[13px] font-medium text-text-secondary hover:text-text-primary px-3 py-2 rounded-full border border-transparent hover:border-text-primary/10">Vedi tutti →</Link>}
        hideIfEmpty
        isEmpty={continueData.length === 0}
      >
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2">
          {continueData.map((m, i) => {
            const entry = progressMap[String(m.id)]!;
            return (
              <ContinueCard
                key={m.id}
                manga={m}
                chapterId={entry.lastChapterId}
                chapterNumber={entry.lastChapterNumber ?? entry.lastChapterId}
                page={entry.lastPage}
                lastReadLabel={RECENT_LABELS[i] ?? 'Recente'}
              />
            );
          })}
        </ShelfGrid>
      </Shelf>

      <Shelf id="home-trending" eyebrow="人気 · In tendenza" title="Cosa legge l'Italia">
        <ShelfGrid cols="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {trending.isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
                  <Skeleton className="h-4 w-2/3 mb-1.5" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))
            : (trending.data ?? []).map((m, i) => <TrendingCard key={m.id} manga={m} rank={i} />)}
        </ShelfGrid>
      </Shelf>

      <Shelf eyebrow="新作 · Novità" title="Capitoli appena pubblicati">
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2">
          {newRel.isLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-md" />)
            : (newRel.data ?? [])
                .filter((e) => e.manga)
                .map((e) => <NewItem key={e.chapter.id} manga={e.manga!} chapter={e.chapter} />)}
        </ShelfGrid>
      </Shelf>

      <Shelf eyebrow="ジャンル · Generi" title="Esplora per atmosfera">
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {GENRES.map((g) => <GenreCard key={g.name} {...g} />)}
        </ShelfGrid>
      </Shelf>

      <footer className="flex items-center gap-[18px] py-6 mt-6 border-t border-dashed border-text-primary/[0.14]">
        <div className="w-11 h-11 bg-vermilion text-bg rounded-md grid place-items-center font-jp font-bold text-[22px] -rotate-[4deg] shrink-0">朱</div>
        <div className="text-[13px] text-text-secondary leading-[1.5]">
          <strong className="text-text-primary">Yomi</strong> — un browser per leggere, non per essere distratti.
          <br />
          Sorgente: <span className="font-mono text-[11.5px] inline-block px-2.5 py-0.5 bg-surface-1 border border-text-primary/[0.08] rounded-full">localhost:4567 (Suwayomi)</span>
        </div>
      </footer>
    </div>
  );
}
