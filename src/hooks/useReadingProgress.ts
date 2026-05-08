// src/hooks/useReadingProgress.ts
import { useEffect, useMemo, useRef } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import { debounce } from '@/lib/debounce';
import { PROGRESS_DEBOUNCE_MS } from '@/lib/constants';

export function useReadingProgress(mangaId: string | undefined) {
  const setProgress = useLibraryStore((s) => s.setProgress);
  const progress = useLibraryStore((s) =>
    mangaId ? s.progress[mangaId] : undefined,
  );

  const debouncedSave = useMemo(
    () =>
      debounce(
        (...args: [chapterId: string, page: number]) =>
          mangaId && setProgress(mangaId, args[0], args[1]),
        PROGRESS_DEBOUNCE_MS,
      ),
    [mangaId, setProgress],
  );
  const ref = useRef(debouncedSave);
  ref.current = debouncedSave;

  // Flush in caso di unmount
  useEffect(() => () => ref.current.flush(), []);

  return {
    progress: progress ?? null,
    save: (chapterId: string, page: number) => debouncedSave(chapterId, page),
    flush: () => debouncedSave.flush(),
  };
}
