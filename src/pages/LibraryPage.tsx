// src/pages/LibraryPage.tsx
import { useMemo, useState } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import { useChapterCountStore } from '@/store/chapterCountStore';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';
import { LibraryToolbar, type LibFilter } from '@/components/library/LibraryToolbar';
import { LibraryGrid, type LibraryEntry } from '@/components/library/LibraryGrid';
import { Skeleton } from '@/components/ui/Skeleton';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Search } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

export default function LibraryPage() {
  const savedIds = useLibraryStore((s) => s.savedIds);
  const progress = useLibraryStore((s) => s.progress);
  const getCount = useChapterCountStore((s) => s.getCount);
  const numericIds = useMemo(
    () => savedIds.map((id) => parseInt(id, 10)).filter((n) => Number.isFinite(n)),
    [savedIds],
  );
  const { data, isLoading } = useMangaCatalog(
    { ids: numericIds },
    numericIds.length > 0,
  );
  const openSearch = useUiStore((s) => s.openSearch);
  const [filter, setFilter] = useState<LibFilter>('all');

  const entries: LibraryEntry[] = useMemo(() => {
    if (!data) return [];
    return data.data.map((m) => ({ manga: m, progress: progress[String(m.id)] ?? null }));
  }, [data, progress]);

  const filtered = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'reading')   return entries.filter((e) => e.progress != null);
    if (filter === 'unstarted') return entries.filter((e) => e.progress == null);
    if (filter === 'completed') {
      return entries.filter((e) => {
        if (!e.progress) return false;
        const totalChapters = getCount(String(e.manga.id));
        const lastChapterNumber = parseInt(e.progress.lastChapterId, 10);
        return totalChapters !== undefined && lastChapterNumber >= totalChapters - 1;
      });
    }
    return entries;
  }, [entries, filter, getCount]);

  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <header className="mb-8">
        <div className="font-mono text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase mb-2">
          本棚 · La mia libreria
        </div>
        <h1 className="font-serif text-[44px] font-semibold -tracking-[0.03em] mb-6 leading-none">
          {savedIds.length} {savedIds.length === 1 ? 'opera salvata' : 'opere salvate'}
        </h1>
        <LibraryToolbar filter={filter} onChange={setFilter} total={filtered.length} />
      </header>

      {savedIds.length === 0 ? (
        <div className="grid place-items-center text-center py-20">
          <div className="font-jp text-[100px] leading-none text-text-tertiary mb-4">無</div>
          <h2 className="font-serif text-2xl mb-2">La tua libreria è vuota</h2>
          <p className="text-text-secondary mb-6 max-w-md">
            Cerca un manga e aggiungilo alla libreria per ritrovarlo qui.
          </p>
          <div className="flex gap-3">
            <Button variant="primary" leftIcon={Search} onClick={openSearch}>Cerca un manga</Button>
            <Link to="/"><Button variant="outline">Torna al catalogo</Button></Link>
          </div>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
              <Skeleton className="h-4 w-2/3 mb-1.5" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <LibraryGrid entries={filtered} />
      )}
    </div>
  );
}
