// src/services/mangadex/mappers.ts — converte API → domain
import type { Manga, Chapter, ChapterPages, Tag } from '@/types/manga';
import type {
  MdManga, MdChapter, MdAtHomeResponse, MdTag,
  MdLocalizedString, MdRelationship, MdCoverArtAttrs, MdAuthorAttrs,
} from './types';

/** Picks first available localized string in priority order. */
export function pickLocalized(
  obj: MdLocalizedString | MdLocalizedString[] | undefined,
  prefer: string[] = ['it', 'en', 'ja-ro', 'ja'],
): string {
  if (!obj) return '';
  if (Array.isArray(obj)) {
    for (const lang of prefer) {
      const found = obj.find((entry) => lang in entry);
      if (found?.[lang]) return found[lang];
    }
    return Object.values(obj[0] ?? {})[0] ?? '';
  }
  for (const lang of prefer) if (obj[lang]) return obj[lang];
  const firstVal = Object.values(obj)[0];
  return firstVal ?? '';
}

/** Extract Japanese title from altTitles or main title. */
export function pickJpTitle(main: MdLocalizedString, alt: MdLocalizedString[]): string {
  if (main.ja) return main.ja;
  for (const t of alt) {
    if (t.ja) return t.ja;
  }
  return '';
}

function findRel<T>(rels: MdRelationship[], type: string): MdRelationship<T> | undefined {
  return rels.find((r) => r.type === type) as MdRelationship<T> | undefined;
}

export function mapManga(api: MdManga): Manga {
  const a = api.attributes;
  const cover = findRel<MdCoverArtAttrs>(api.relationships, 'cover_art');
  const author = findRel<MdAuthorAttrs>(api.relationships, 'author');
  const artist = findRel<MdAuthorAttrs>(api.relationships, 'artist');

  const genres = a.tags
    .filter((t) => t.attributes.group === 'genre' || t.attributes.group === 'theme')
    .map((t) => pickLocalized(t.attributes.name, ['it', 'en']))
    .filter(Boolean);

  return {
    id: api.id,
    title: pickLocalized(a.title, ['it', 'en', 'ja-ro', 'ja']),
    jp: pickJpTitle(a.title, a.altTitles),
    altTitles: a.altTitles
      .map((t) => Object.values(t)[0])
      .filter((v): v is string => Boolean(v)),
    author: author?.attributes?.name ?? 'Sconosciuto',
    artist: artist?.attributes?.name ?? '',
    year: a.year,
    status: a.status,
    contentRating: a.contentRating === 'pornographic' ? 'erotica' : a.contentRating,
    originalLanguage: a.originalLanguage,
    genres,
    syn: pickLocalized(a.description, ['it', 'en']),
    coverFile: cover?.attributes?.fileName ?? null,
    ratingScore: a.rating?.bayesian ?? null,
    followedCount: a.followedCount ?? null,
  };
}

export function mapChapter(api: MdChapter): Chapter {
  const a = api.attributes;
  const mangaRel = findRel(api.relationships, 'manga');
  return {
    id: api.id,
    mangaId: mangaRel?.id ?? '',
    number: a.chapter ?? 'Oneshot',
    title: a.title || null,
    volume: a.volume || null,
    publishAt: a.publishAt,
    pages: a.pages || null,
    language: 'it',
  };
}

export function mapChapterPages(chapterId: string, api: MdAtHomeResponse): ChapterPages {
  return {
    chapterId,
    baseUrl: api.baseUrl,
    hash: api.chapter.hash,
    files: api.chapter.data,
    dataSaverFiles: api.chapter.dataSaver,
  };
}

export function mapTag(api: MdTag): Tag {
  return {
    id: api.id,
    name: pickLocalized(api.attributes.name, ['it', 'en']),
    group: api.attributes.group,
  };
}
