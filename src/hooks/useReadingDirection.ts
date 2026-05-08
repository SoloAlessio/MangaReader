// src/hooks/useReadingDirection.ts
import { useUiStore } from '@/store/uiStore';
import type { Manga, ReadingDirection } from '@/types/manga';

export function useReadingDirection(manga: Pick<Manga, 'originalLanguage'> | undefined): ReadingDirection {
  const override = useUiStore((s) => s.readerDirectionOverride);
  if (override) return override;
  if (!manga) return 'rtl';
  return manga.originalLanguage === 'ja' ? 'rtl' : 'ltr';
}
