// src/hooks/useReadingProgress.ts
import { useEffect, useMemo, useCallback } from 'react';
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
        (...args: [chapterId: string, page: number, chapterNumber?: string]) =>
          mangaId && setProgress(mangaId, args[0], args[1], args[2]),
        PROGRESS_DEBOUNCE_MS,
      ),
    [mangaId, setProgress],
  );

  // Flush dell'eventuale save pending quando debouncedSave viene rimpiazzato
  // (cambio mangaId) o quando il consumer si smonta. Niente ref.
  useEffect(() => () => debouncedSave.flush(), [debouncedSave]);

  // Stable refs (debouncedSave è memoizzato → save/flush sono stabili).
  const save = useCallback(
    (chapterId: string, page: number, chapterNumber?: string) =>
      debouncedSave(chapterId, page, chapterNumber),
    [debouncedSave],
  );
  const flush = useCallback(() => debouncedSave.flush(), [debouncedSave]);

  return {
    progress: progress ?? null,
    save,
    flush,
  };
}
