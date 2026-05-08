// src/services/mangadex/manga.ts
import { mdFetch } from './client';
import { mapManga } from './mappers';
import type { Manga } from '@/types/manga';
import type { MdManga, MdListResponse, MdSingleResponse } from './types';
import { CONTENT_RATINGS } from '@/lib/constants';

const COMMON_INCLUDES = ['cover_art', 'author', 'artist'];

export interface ListOptions {
  limit?: number;
  offset?: number;
  title?: string;
  order?: Record<string, 'asc' | 'desc'>;
  ids?: string[];
}

function flattenOrder(order?: Record<string, 'asc' | 'desc'>) {
  const out: Record<string, 'asc' | 'desc'> = {};
  if (!order) return out;
  for (const [k, v] of Object.entries(order)) {
    out[`order[${k}]`] = v;
  }
  return out;
}

export interface ListResult {
  data: Manga[];
  total: number;
  limit: number;
  offset: number;
}

export async function listManga(opts: ListOptions = {}): Promise<ListResult> {
  const params = {
    limit: opts.limit ?? 20,
    offset: opts.offset ?? 0,
    title: opts.title,
    'availableTranslatedLanguage[]': ['it'],
    'contentRating[]': [...CONTENT_RATINGS],
    'includes[]': COMMON_INCLUDES,
    'ids[]': opts.ids,
    ...flattenOrder(opts.order),
  };
  const res = await mdFetch<MdListResponse<MdManga>>('/manga', params);
  return {
    data: res.data.map(mapManga),
    total: res.total,
    limit: res.limit,
    offset: res.offset,
  };
}

export async function getManga(id: string): Promise<Manga> {
  const res = await mdFetch<MdSingleResponse<MdManga>>(`/manga/${id}`, {
    'includes[]': COMMON_INCLUDES,
  });
  return mapManga(res.data);
}

export async function searchManga(query: string, limit = 10): Promise<Manga[]> {
  if (!query.trim()) return [];
  const { data } = await listManga({ title: query.trim(), limit });
  return data;
}

export async function listTrending(limit = 5): Promise<Manga[]> {
  const { data } = await listManga({ limit, order: { followedCount: 'desc' } });
  return data;
}
