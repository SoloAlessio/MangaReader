// src/services/suwayomi/mappers.ts — Suwayomi GraphQL → domain types
import type {
  Manga,
  Chapter,
  ChapterPages,
  MangaStatus,
  ContentRating,
} from '@/types/manga';
import type { SuwManga, SuwChapter } from './types';
import { absoluteSuwUrl, resolveThumbnailUrl } from './image-url';

/** Normalizza lo status string Suwayomi al MangaStatus domain. */
export function mapStatus(s: string | null | undefined): MangaStatus {
  switch ((s ?? '').toUpperCase()) {
    case 'ONGOING':
    case 'PUBLISHING':
      return 'ongoing';
    case 'COMPLETED':
      return 'completed';
    case 'HIATUS':
    case 'ON_HIATUS':
      return 'hiatus';
    case 'CANCELLED':
    case 'CANCELED':
      return 'cancelled';
    default:
      return 'unknown';
  }
}

/**
 * Estrae il primo titolo "japanese-looking" da un array di altTitles.
 * Suwayomi non espone direttamente il titolo originale ja, quindi facciamo
 * un best-effort detection cercando caratteri kana/kanji.
 */
const JP_REGEX = /[぀-ゟ゠-ヿ一-鿿]/;
export function detectJpTitle(title: string, altTitles: string[]): string {
  if (JP_REGEX.test(title)) return title;
  for (const t of altTitles) {
    if (JP_REGEX.test(t)) return t;
  }
  return '';
}

export function mapManga(api: SuwManga): Manga {
  return {
    id: api.id,
    sourceId: api.sourceId,
    realUrl: api.realUrl ?? null,
    title: api.title,
    jp: detectJpTitle(api.title, []),
    altTitles: [],
    author: api.author ?? 'Sconosciuto',
    artist: api.artist ?? '',
    year: null,
    status: mapStatus(api.status),
    contentRating: 'safe' as ContentRating,
    genres: api.genre ?? [],
    syn: api.description ?? '',
    thumbnailUrl: resolveThumbnailUrl(api.id, api.thumbnailUrl),
  };
}

export function mapChapter(api: SuwChapter): Chapter {
  return {
    id: api.id,
    mangaId: api.mangaId,
    number: String(api.chapterNumber ?? 'Oneshot'),
    title: api.name && api.name.trim().length > 0 ? api.name : null,
    volume: null,
    publishAt: parseUploadDate(api.uploadDate),
    pages: api.pageCount > 0 ? api.pageCount : null,
    language: 'it',
    sourceOrder: api.sourceOrder,
  };
}

/**
 * Suwayomi ritorna uploadDate come stringa di millisecondi epoch (es. "1701234567890")
 * o talvolta come ISO. Normalizziamo a ISO.
 */
export function parseUploadDate(raw: string): string {
  if (!raw) return new Date(0).toISOString();
  const asNum = Number(raw);
  if (Number.isFinite(asNum) && asNum > 0) {
    return new Date(asNum).toISOString();
  }
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date(0).toISOString();
}

/**
 * I pages restituiti da Suwayomi possono essere relativi (es. "/api/v1/manga/.../page/0").
 * Li convertiamo tutti ad assoluti per uso diretto nel reader.
 */
export function mapChapterPages(chapterId: number, pages: string[]): ChapterPages {
  const urls = pages.map(absoluteSuwUrl);
  return {
    chapterId,
    urls,
    count: urls.length,
  };
}
