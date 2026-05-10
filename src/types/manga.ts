// src/types/manga.ts — domain model (Suwayomi backend)
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled' | 'unknown';
export type ContentRating = 'safe' | 'suggestive' | 'erotica';
export type ReadingDirection = 'rtl' | 'ltr';

export interface Manga {
  id: number;                // Suwayomi internal ID (numerico)
  sourceId: string;          // Suwayomi source ID (per future multi-source)
  realUrl: string | null;    // URL originale su mangaworld (se serve "open in browser")
  title: string;             // it se presente, altrimenti EN
  jp: string;                // titolo originale ja (vuoto se non disponibile da extension)
  altTitles: string[];
  author: string;
  artist: string;
  year: number | null;
  status: MangaStatus;
  contentRating: ContentRating;
  genres: string[];
  syn: string;
  thumbnailUrl: string | null;  // URL completo (Suwayomi proxy o CDN MangaWorld)
}

export interface Chapter {
  id: number;                // Suwayomi internal chapter ID
  mangaId: number;
  number: string;            // "142", "12.5", "Oneshot"
  title: string | null;
  volume: string | null;
  publishAt: string;         // ISO da Suwayomi `uploadDate`
  pages: number | null;
  language: 'it';
  sourceOrder: number;       // 1-based indice del cap nel source — necessario per costruire URL pagine
}

export interface ChapterPages {
  chapterId: number;
  urls: string[];            // array completo di URL già pronti (proxy Suwayomi)
  count: number;
}
