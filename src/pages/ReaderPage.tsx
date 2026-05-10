// src/pages/ReaderPage.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useAnimationControls, type PanInfo } from 'framer-motion';
import { useManga } from '@/hooks/useManga';
import { useChapters } from '@/hooks/useChapters';
import { useChapterPages } from '@/hooks/useChapterPages';
import { useReadingDirection } from '@/hooks/useReadingDirection';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { usePrefetchPage } from '@/hooks/usePrefetchPage';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/hooks/useToast';
import { ReaderTopBar } from '@/components/reader/ReaderTopBar';
import { ReaderProgress } from '@/components/reader/ReaderProgress';
import { PagesStrip } from '@/components/reader/PagesStrip';
import { ReaderPage as PageView } from '@/components/reader/ReaderPage';
import { PageEdge } from '@/components/reader/PageEdge';
import { ReaderLoadingState, ReaderErrorState } from '@/components/reader/ReaderLoadingState';
import { EndOfChapterPanel } from '@/components/reader/EndOfChapterPanel';
import { FocusExitButton } from '@/components/reader/FocusExitButton';

export default function ReaderPage() {
  const { mangaId: mangaIdRaw, chapterId: chapterIdRaw } = useParams<{ mangaId: string; chapterId: string }>();
  const mangaId = mangaIdRaw ? parseInt(mangaIdRaw, 10) : undefined;
  const chapterId = chapterIdRaw ? parseInt(chapterIdRaw, 10) : undefined;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { push: pushToast } = useToast();

  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10));
  const idx = page - 1;

  const { data: manga } = useManga(mangaId);
  const { data: chaptersResp } = useChapters(mangaId);
  const { data: pagesData, isLoading: loadingPages, error: pagesError, refetch } = useChapterPages(chapterId);

  const direction = useReadingDirection(manga);
  const zoom = useUiStore((s) => s.readerZoom);
  const focus = useUiStore((s) => s.readerFocus);

  const { save, flush } = useReadingProgress(mangaId !== undefined ? String(mangaId) : undefined);

  const urls = useMemo(() => pagesData?.urls ?? [], [pagesData]);
  // Suwayomi non espone data-saver thumb separati: usiamo gli stessi URL.
  const thumbUrls = urls;

  const totalPages = urls.length;

  // PREFETCH della prossima pagina
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  usePrefetchPage(urls, idx, isMobile ? 1 : 2);

  // Capitoli per next/prev
  const sortedChapters = useMemo(() => {
    if (!chaptersResp) return [];
    return [...chaptersResp.data].sort((a, b) => Number(a.number || 0) - Number(b.number || 0));
  }, [chaptersResp]);
  const currentChapterIndex = sortedChapters.findIndex((c) => c.id === chapterId);
  const nextChapter = currentChapterIndex >= 0 ? sortedChapters[currentChapterIndex + 1] : null;
  const currentChapter = currentChapterIndex >= 0 ? sortedChapters[currentChapterIndex] : null;

  // Salva il progresso ogni volta che la pagina cambia
  useEffect(() => {
    if (chapterId !== undefined && totalPages > 0 && idx >= 0 && idx < totalPages) {
      save(String(chapterId), page, currentChapter?.number);
    }
  }, [chapterId, page, idx, totalPages, save, currentChapter?.number]);

  useEffect(() => () => flush(), [flush]);

  const goToPage = useCallback(
    (target: number) => {
      const next = Math.max(1, Math.min(totalPages, target));
      if (next === page) return;
      setParams({ page: String(next) }, { replace: true });
    },
    [page, totalPages, setParams],
  );

  const [showEnd, setShowEnd] = useState(false);

  useEffect(() => {
    setShowEnd(false);
  }, [chapterId]);

  const goNext = useCallback(() => {
    if (page < totalPages) {
      goToPage(page + 1);
    } else {
      setShowEnd(true);
    }
  }, [page, totalPages, goToPage]);

  const goPrev = useCallback(() => {
    if (page > 1) goToPage(page - 1);
  }, [page, goToPage]);

  const goToPrevChapter = useCallback(() => {
    const prevChapter = currentChapterIndex >= 0 ? sortedChapters[currentChapterIndex - 1] : null;
    if (prevChapter) {
      navigate(`/reader/${mangaId}/${prevChapter.id}?page=1`);
    }
  }, [currentChapterIndex, sortedChapters, mangaId, navigate]);

  const goToNextChapter = useCallback(() => {
    if (nextChapter) {
      navigate(`/reader/${mangaId}/${nextChapter.id}?page=1`);
    }
  }, [nextChapter, mangaId, navigate]);

  // Mappatura tasti freccia in base alla direzione.
  // Priorità ESC: 1) chiudi end-panel, 2) esci da focus mode,
  // 3) esci da fullscreen, 4) torna indietro.
  useKeyboard((e) => {
    if (showEnd) {
      if (e.key === 'Escape') { e.preventDefault(); setShowEnd(false); }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (focus) { useUiStore.getState().toggleFocus(); return; }
      if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
      navigate(-1);
      return;
    }
    if (e.key === ' ') { e.preventDefault(); goNext(); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); useUiStore.getState().toggleFocus(); return; }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); useUiStore.getState().setZoom(0.1); return; }
    if (e.key === '-') { e.preventDefault(); useUiStore.getState().setZoom(-0.1); return; }
    if (e.key === '0') { e.preventDefault(); useUiStore.getState().resetZoom(); return; }

    if (direction === 'rtl') {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goPrev(); }
    } else {
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goPrev(); }
    }
  });

  // Wheel zoom (Cmd/Ctrl + wheel)
  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      useUiStore.getState().setZoom(e.deltaY > 0 ? -0.1 : 0.1);
    };
    window.addEventListener('wheel', handler, { passive: false });
    return () => window.removeEventListener('wheel', handler);
  }, []);

  // Notifica toast su rate-limit
  useEffect(() => {
    const e = pagesError as { status?: number; message?: string } | null;
    if (e?.status === 429) {
      pushToast('Suwayomi chiede di rallentare un attimo…', '遅');
    }
  }, [pagesError, pushToast]);

  // Swipe (mobile)
  const swipe = useAnimationControls();
  const onSwipeEnd = (_e: unknown, info: PanInfo) => {
    const threshold = window.innerWidth * 0.3;
    if (info.offset.x < -threshold) {
      if (direction === 'rtl') goPrev(); else goNext();
    } else if (info.offset.x > threshold) {
      if (direction === 'rtl') goNext(); else goPrev();
    }
    swipe.start({ x: 0 });
  };

  if (loadingPages || !pagesData) return <ReaderLoadingState />;
  if (pagesError) {
    return (
      <ReaderErrorState
        message={String((pagesError as Error).message ?? 'Errore sconosciuto')}
        onRetry={() => refetch()}
      />
    );
  }
  if (!totalPages) {
    return <ReaderErrorState message="Capitolo senza pagine" onRetry={() => refetch()} />;
  }

  const chapterLabel = currentChapter
    ? `Cap. ${currentChapter.number}${currentChapter.title ? ` — ${currentChapter.title}` : ''}`
    : 'Capitolo';

  return (
    <>
      <ReaderTopBar
        title={manga?.title ?? 'Caricamento…'}
        chapterLabel={chapterLabel}
        effectiveDirection={direction}
      />

      <div className="flex-1 relative overflow-hidden">
        <PageEdge
          side={direction === 'rtl' ? 'right' : 'left'}
          label="前"
          disabled={page <= 1}
          onClick={goPrev}
        />
        <PageEdge
          side={direction === 'rtl' ? 'left' : 'right'}
          label="次"
          disabled={false /* ultima pagina apre EndOfChapter */}
          onClick={goNext}
        />

        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          onDragEnd={onSwipeEnd}
          animate={swipe}
          className="absolute inset-0"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <PageView
              key={page}
              url={urls[idx]!}
              pageNumber={page}
              direction={direction}
              zoom={zoom}
              onReload={() => refetch()}
            />
          </AnimatePresence>
        </motion.div>

        {showEnd && (
          <EndOfChapterPanel
            mangaId={String(mangaId!)}
            chapterNumber={currentChapter?.number ?? '—'}
            nextChapterId={nextChapter ? String(nextChapter.id) : null}
            onDismiss={() => setShowEnd(false)}
          />
        )}
      </div>

      <FocusExitButton />

      <motion.footer
        initial={{ y: 100 }}
        animate={{ y: focus ? 100 : 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: focus ? 0 : 0.2 }}
        className="relative z-10 px-6 sm:px-7 pt-4 pb-6 flex flex-col gap-3.5"
      >
        <ReaderProgress currentPage={page} totalPages={totalPages} />
        <PagesStrip
          thumbUrls={thumbUrls}
          currentIdx={idx}
          onSelect={(i) => goToPage(i + 1)}
        />
        {page === 1 && (
          <div className="flex gap-3 justify-center">
            {currentChapterIndex > 0 && (
              <button
                onClick={goToPrevChapter}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                ← Capitolo precedente
              </button>
            )}
            {nextChapter && page >= totalPages && (
              <button
                onClick={goToNextChapter}
                className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
              >
                Prossimo capitolo →
              </button>
            )}
          </div>
        )}
      </motion.footer>
    </>
  );
}
