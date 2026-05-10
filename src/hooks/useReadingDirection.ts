// src/hooks/useReadingDirection.ts
import { useUiStore } from '@/store/uiStore';
import type { Manga, ReadingDirection } from '@/types/manga';

/**
 * Default RTL: il source MangaWorld ospita ~95% manga giapponesi.
 * L'utente può forzare ltr/rtl via DirectionToggle (uiStore.readerDirectionOverride).
 */
export function useReadingDirection(_manga: Pick<Manga, 'id'> | undefined): ReadingDirection {
  const override = useUiStore((s) => s.readerDirectionOverride);
  if (override) return override;
  return 'rtl';
}
