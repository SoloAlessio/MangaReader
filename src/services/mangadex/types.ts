// src/services/mangadex/types.ts — shape API MangaDex (subset usato)

export interface MdLocalizedString { [lang: string]: string }

export interface MdRelationship<T = unknown> {
  id: string;
  type: string;
  attributes?: T;
}

export interface MdCoverArtAttrs { fileName: string; volume?: string | null }
export interface MdAuthorAttrs { name: string }

export interface MdMangaAttrs {
  title: MdLocalizedString;
  altTitles: MdLocalizedString[];
  description: MdLocalizedString;
  originalLanguage: string;
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  year: number | null;
  contentRating: 'safe' | 'suggestive' | 'erotica' | 'pornographic';
  tags: Array<{ id: string; type: 'tag'; attributes: { name: MdLocalizedString; group: string } }>;
  rating?: { bayesian?: number };
  followedCount?: number;
}

export interface MdManga {
  id: string;
  type: 'manga';
  attributes: MdMangaAttrs;
  relationships: MdRelationship[];
}

export interface MdChapterAttrs {
  chapter: string | null;
  title: string | null;
  volume: string | null;
  publishAt: string;
  pages: number;
  translatedLanguage: string;
}

export interface MdChapter {
  id: string;
  type: 'chapter';
  attributes: MdChapterAttrs;
  relationships: MdRelationship[];
}

export interface MdAtHomeResponse {
  result: 'ok';
  baseUrl: string;
  chapter: { hash: string; data: string[]; dataSaver: string[] };
}

export interface MdTagAttrs {
  name: MdLocalizedString;
  group: 'genre' | 'theme' | 'format' | 'content';
}

export interface MdTag {
  id: string;
  type: 'tag';
  attributes: MdTagAttrs;
}

export interface MdListResponse<T> {
  result: 'ok';
  data: T[];
  limit: number;
  offset: number;
  total: number;
}

export interface MdSingleResponse<T> {
  result: 'ok';
  data: T;
}
