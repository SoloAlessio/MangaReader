// src/types/manga.ts — domain model
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
export type ContentRating = 'safe' | 'suggestive' | 'erotica';
export type ReadingDirection = 'rtl' | 'ltr';

export interface Manga {
  id: string;
  title: string;            // it → en → ja-romaji
  jp: string;               // titolo originale ja se disponibile (vuoto se no)
  altTitles: string[];
  author: string;
  artist: string;
  year: number | null;
  status: MangaStatus;
  contentRating: ContentRating;
  originalLanguage: string; // 'ja' | 'ko' | 'zh' | ...
  genres: string[];         // tag names
  syn: string;              // it → en
  coverFile: string | null;
  ratingScore: number | null;
  followedCount: number | null;
}

export interface Chapter {
  id: string;
  mangaId: string;
  number: string;           // '142', '12.5', 'Oneshot'
  title: string | null;
  volume: string | null;
  publishAt: string;        // ISO
  pages: number | null;
  language: 'it';
}

export interface ChapterPages {
  chapterId: string;
  baseUrl: string;
  hash: string;
  files: string[];
  dataSaverFiles: string[];
}

export interface Tag {
  id: string;
  name: string;
  group: 'genre' | 'theme' | 'format' | 'content';
}
