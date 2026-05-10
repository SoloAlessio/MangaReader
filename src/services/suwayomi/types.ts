// src/services/suwayomi/types.ts — shape delle risposte GraphQL Suwayomi (subset usato)

export interface SuwSource {
  id: string;          // long string hash
  name: string;
  lang: string;
  iconUrl?: string;
}

export interface SuwSourceList {
  nodes: SuwSource[];
}

export interface SuwManga {
  id: number;
  sourceId: string;
  title: string;
  thumbnailUrl: string | null;   // può essere relativo (es. "/api/v1/manga/17/thumbnail")
  realUrl: string | null;
  description: string | null;
  genre: string[];
  author: string | null;
  artist: string | null;
  status: string | null;     // "ONGOING" | "COMPLETED" | "HIATUS" | "CANCELLED" | "UNKNOWN"
  inLibrary?: boolean;
  initialized?: boolean;     // true se i dati sono stati popolati dal source
}

export interface SuwMangaList {
  mangas: SuwManga[];
  hasNextPage: boolean;
}

export interface SuwChapter {
  id: number;
  mangaId: number;
  name: string | null;
  chapterNumber: number;
  sourceOrder: number;        // 1-based, posizione nel source
  uploadDate: string;         // numerico string ms epoch
  pageCount: number;          // -1 se non ancora fetchato
  isRead: boolean;
}

export interface SuwChapterNode {
  nodes: SuwChapter[];
}

export interface SuwFetchPagesPayload {
  pages: string[];        // array di URL (possibilmente relativi)
}
