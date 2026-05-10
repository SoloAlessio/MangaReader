// src/services/suwayomi/manga.ts
import { suwRequest } from './client';
import {
  FETCH_SOURCE_MANGA,
  GET_MANGA,
  FETCH_MANGA,
} from './queries';
import { mapManga } from './mappers';
import { MANGAWORLD_SOURCE_ID } from '@/lib/constants';
import type { Manga } from '@/types/manga';
import type { SuwManga, SuwMangaList } from './types';

type SourceMangaType = 'POPULAR' | 'LATEST' | 'SEARCH';

export interface ListOptions {
  limit?: number;     // mantenuta per compat con vecchio hook signature
  offset?: number;    // idem
  title?: string;     // se presente, attiva la modalità SEARCH
  ids?: number[];     // se presente, fa query individuale per ciascun id
  page?: number;      // pagina Suwayomi (1-based), default 1
}

export interface ListResult {
  data: Manga[];
  total: number;
  limit: number;
  offset: number;
}

async function fetchSource(
  type: SourceMangaType,
  page = 1,
  query?: string,
): Promise<{ mangas: Manga[]; hasNextPage: boolean }> {
  const res = await suwRequest<{ fetchSourceManga: SuwMangaList }>(
    FETCH_SOURCE_MANGA,
    { source: MANGAWORLD_SOURCE_ID, type, page, query: query ?? null },
  );
  return {
    mangas: res.fetchSourceManga.mangas.map(mapManga),
    hasNextPage: res.fetchSourceManga.hasNextPage,
  };
}

/**
 * Lista manga generica. Se `opts.ids` è popolato, fa query individuale per ciascuno.
 * Se `opts.title` è popolato, fa search. Altrimenti default a POPULAR.
 */
export async function listManga(opts: ListOptions = {}): Promise<ListResult> {
  if (opts.ids && opts.ids.length > 0) {
    const mangas = await Promise.all(opts.ids.map((id) => getManga(id).catch(() => null)));
    const data = mangas.filter((m): m is Manga => m !== null);
    return {
      data,
      total: data.length,
      limit: opts.ids.length,
      offset: 0,
    };
  }
  const page = opts.page ?? 1;
  const { mangas, hasNextPage } = opts.title
    ? await fetchSource('SEARCH', page, opts.title)
    : await fetchSource('POPULAR', page);

  return {
    data: mangas,
    total: hasNextPage ? page * 25 + 1 : (page - 1) * 25 + mangas.length,
    limit: mangas.length,
    offset: (page - 1) * 25,
  };
}

/**
 * Single manga. Lazy-fetch: se il manga non è ancora popolato (initialized=false
 * o campi chiave vuoti), forza fetch dal source poi rilegge.
 */
export async function getManga(id: number): Promise<Manga> {
  const first = await suwRequest<{ manga: SuwManga | null }>(GET_MANGA, { id });
  let raw = first.manga;
  if (!raw || !raw.title || raw.initialized === false) {
    const fetched = await suwRequest<{ fetchManga: { manga: SuwManga } }>(FETCH_MANGA, { id });
    raw = fetched.fetchManga.manga;
  }
  if (!raw) {
    throw new Error(`Manga ${id} non trovato in Suwayomi`);
  }
  return mapManga(raw);
}

/**
 * Search per titolo nella source di default (MangaWorld).
 */
export async function searchManga(query: string, limit = 10): Promise<Manga[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const { mangas } = await fetchSource('SEARCH', 1, trimmed);
  return mangas.slice(0, limit);
}

/**
 * Top trending: usa il feed POPULAR del source.
 */
export async function listTrending(limit = 5): Promise<Manga[]> {
  const { mangas } = await fetchSource('POPULAR', 1);
  return mangas.slice(0, limit);
}
