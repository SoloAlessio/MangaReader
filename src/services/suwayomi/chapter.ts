// src/services/suwayomi/chapter.ts
import { suwRequest } from './client';
import {
  GET_CHAPTERS,
  FETCH_CHAPTERS,
  FETCH_CHAPTER_PAGES,
  FETCH_SOURCE_MANGA,
} from './queries';
import { mapChapter, mapChapterPages, mapManga } from './mappers';
import { MANGAWORLD_SOURCE_ID } from '@/lib/constants';
import type { Chapter, ChapterPages, Manga } from '@/types/manga';
import type {
  SuwChapter,
  SuwChapterNode,
  SuwFetchPagesPayload,
  SuwMangaList,
} from './types';

export interface ChapterListResult {
  data: Chapter[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Lista capitoli per un manga. Lazy-fetch: se la query torna 0 capitoli,
 * triggera fetchChapters mutation poi rilegge.
 */
export async function listChapters(
  mangaId: number,
  limit = 1000,
  offset = 0,
): Promise<ChapterListResult> {
  const res = await suwRequest<{ chapters: SuwChapterNode }>(GET_CHAPTERS, { mangaId });
  let nodes = res.chapters.nodes;

  if (nodes.length === 0) {
    const fetched = await suwRequest<{ fetchChapters: { chapters: SuwChapter[] } }>(
      FETCH_CHAPTERS,
      { mangaId },
    );
    nodes = fetched.fetchChapters.chapters;
  }

  const sliced = nodes.slice(offset, offset + limit);
  return {
    data: sliced.map(mapChapter),
    total: nodes.length,
    limit: sliced.length,
    offset,
  };
}

/**
 * Recupera l'array di URL pagine per un capitolo. Suwayomi internamente
 * scarica le immagini (proxy) e le serve via /api/v1/...; la mutation
 * ritorna la lista già pronta.
 */
export async function getChapterPages(chapterId: number): Promise<ChapterPages> {
  const res = await suwRequest<{ fetchChapterPages: SuwFetchPagesPayload }>(
    FETCH_CHAPTER_PAGES,
    { chapterId },
  );
  return mapChapterPages(chapterId, res.fetchChapterPages.pages);
}

/**
 * "Nuove uscite" globali del source MangaWorld. Yomi prima usava /chapter
 * sortato per publishAt — Suwayomi non ha esattamente questo, quindi
 * approssimiamo con LATEST manga: ritorniamo i top-N con uno
 * "pseudo-chapter" che rappresenta l'ultimo aggiornamento.
 */
export interface NewReleaseEntry { chapter: Chapter; manga: Manga | null }

export async function listNewReleases(limit = 12): Promise<NewReleaseEntry[]> {
  const res = await suwRequest<{ fetchSourceManga: SuwMangaList }>(
    FETCH_SOURCE_MANGA,
    { source: MANGAWORLD_SOURCE_ID, type: 'LATEST', page: 1, query: null },
  );
  return res.fetchSourceManga.mangas.slice(0, limit).map((rawManga) => {
    const manga = mapManga(rawManga);
    const pseudo: Chapter = {
      id: manga.id * -1,
      mangaId: manga.id,
      number: '—',
      title: 'Nuovo capitolo',
      volume: null,
      publishAt: new Date().toISOString(),
      pages: null,
      language: 'it',
      sourceOrder: 1,
    };
    return { chapter: pseudo, manga };
  });
}
