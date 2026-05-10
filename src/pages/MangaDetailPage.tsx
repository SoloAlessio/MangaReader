// src/pages/MangaDetailPage.tsx
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { DetailHero } from '@/components/detail/DetailHero';
import { SynopsisBlock } from '@/components/detail/SynopsisBlock';
import { InfoGrid } from '@/components/detail/InfoGrid';
import { TagRow } from '@/components/detail/TagRow';
import { ChapterList } from '@/components/detail/ChapterList';
import { Skeleton } from '@/components/ui/Skeleton';
import { useManga } from '@/hooks/useManga';
import { useChapters } from '@/hooks/useChapters';
import { useLibraryStore } from '@/store/libraryStore';
import { useNumericParam } from '@/lib/useNumericParam';

export default function MangaDetailPage() {
  const id = useNumericParam('id');
  const navigate = useNavigate();
  const { data: manga, isLoading: loadingManga, error } = useManga(id);
  const { data: chaptersResp, isLoading: loadingChapters } = useChapters(id);
  const progress = useLibraryStore((s) => (id !== undefined ? s.progress[String(id)] ?? null : null));

  if (error) {
    return (
      <div className="px-9 py-9 max-w-[1280px] mx-auto">
        <div className="font-jp text-[120px] leading-none text-vermilion mb-4">失</div>
        <h1 className="font-serif text-3xl mb-2">Manga non trovato</h1>
        <p className="text-text-secondary mb-6">{String(error)}</p>
        <Link to="/" className="text-vermilion underline">Torna al catalogo</Link>
      </div>
    );
  }

  if (loadingManga || !manga) {
    return (
      <div className="px-9 py-9 max-w-[1280px] mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-1 border border-text-primary/[0.08] rounded-full text-[13px] font-medium text-text-secondary mb-7 hover:text-text-primary hover:border-text-primary/20 hover:-translate-x-0.5 transition-all"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} /> Catalogo
        </button>
        <div className="grid md:grid-cols-[280px_1fr] gap-9 mb-11">
          <Skeleton className="w-[280px] h-[400px] rounded-lg" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const chapters = chaptersResp?.data ?? [];
  // Suwayomi ritorna ASC (oldest first), quindi il primo capitolo è chapters[0]
  const firstChapterId = chapters[0]?.id ?? null;
  const currentChapterId = progress?.lastChapterId ?? null;

  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-1 border border-text-primary/[0.08] rounded-full text-[13px] font-medium text-text-secondary mb-7 hover:text-text-primary hover:border-text-primary/20 hover:-translate-x-0.5 transition-all"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} /> Indietro
      </button>

      <DetailHero
        manga={manga}
        totalChapters={chapters.length}
        firstChapterId={firstChapterId}
      />

      <div className="grid md:grid-cols-[1.1fr_1fr] gap-11">
        <div>
          <SynopsisBlock syn={manga.syn} />
          <InfoGrid manga={manga} />
          <TagRow genres={manga.genres} />
        </div>
        <ChapterList
          chapters={chapters}
          isLoading={loadingChapters}
          mangaId={manga.id}
          currentChapterId={currentChapterId}
        />
      </div>
    </div>
  );
}
