// src/services/mangadex/chapter.ts
import { mdFetch } from './client';
import { mapChapter, mapChapterPages, mapManga } from './mappers';
import type { Chapter, ChapterPages, Manga } from '@/types/manga';
import type { MdChapter, MdAtHomeResponse, MdListResponse, MdManga } from './types';

export async function listChapters(mangaId: string, limit = 100, offset = 0): Promise<{
  data: Chapter[]; total: number; limit: number; offset: number;
}> {
  const res = await mdFetch<MdListResponse<MdChapter>>(`/manga/${mangaId}/feed`, {
    limit, offset,
    'translatedLanguage[]': ['it'],
    'order[chapter]': 'desc',
    'order[volume]': 'desc',
    'includes[]': ['scanlation_group'],
    'contentRating[]': ['safe', 'suggestive', 'erotica'],
  });
  return {
    data: res.data.map(mapChapter),
    total: res.total,
    limit: res.limit,
    offset: res.offset,
  };
}

export async function getChapterPages(chapterId: string): Promise<ChapterPages> {
  const res = await mdFetch<MdAtHomeResponse>(`/at-home/server/${chapterId}`);
  return mapChapterPages(chapterId, res);
}

export interface NewReleaseEntry { chapter: Chapter; manga: Manga | null }

export async function listNewReleases(limit = 12): Promise<NewReleaseEntry[]> {
  const res = await mdFetch<MdListResponse<MdChapter>>('/chapter', {
    limit,
    'translatedLanguage[]': ['it'],
    'order[publishAt]': 'desc',
    'includes[]': ['manga', 'scanlation_group'],
    'contentRating[]': ['safe', 'suggestive', 'erotica'],
  });
  return res.data.map((c) => {
    const mangaRel = c.relationships.find((r) => r.type === 'manga');
    return {
      chapter: mapChapter(c),
      manga: mangaRel?.attributes
        ? mapManga({
            id: mangaRel.id,
            type: 'manga',
            attributes: mangaRel.attributes as MdManga['attributes'],
            relationships: [],
          })
        : null,
    };
  });
}
