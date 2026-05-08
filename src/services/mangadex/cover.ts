// src/services/mangadex/cover.ts — cover URL builder
import { MANGADEX_UPLOADS, COVER_SIZES } from '@/lib/constants';
import type { Manga } from '@/types/manga';

export type CoverSize = keyof typeof COVER_SIZES; // 'sm' | 'md' | 'lg' | 'xl'

export function buildCoverUrl(mangaId: string, fileName: string, size: CoverSize): string {
  const px = COVER_SIZES[size];
  return `${MANGADEX_UPLOADS}/covers/${mangaId}/${fileName}.${px}.jpg`;
}

export function coverUrlFor(manga: Pick<Manga, 'id' | 'coverFile'>, size: CoverSize): string | null {
  if (!manga.coverFile) return null;
  return buildCoverUrl(manga.id, manga.coverFile, size);
}
