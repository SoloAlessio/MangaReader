import { describe, it, expect } from 'vitest';
import { pickLocalized, pickJpTitle, mapManga, mapChapter, mapChapterPages } from '../mappers';
import type { MdManga, MdChapter, MdAtHomeResponse, MdLocalizedString } from '../types';

describe('pickLocalized', () => {
  it('preferenza italiano', () => {
    expect(pickLocalized({ en: 'Hi', it: 'Ciao' })).toBe('Ciao');
  });
  it('fallback inglese', () => {
    expect(pickLocalized({ en: 'Hi', ja: 'こんにちは' })).toBe('Hi');
  });
  it('fallback ja-ro', () => {
    expect(pickLocalized({ ja: 'こ', 'ja-ro': 'Ko' })).toBe('Ko');
  });
  it('vuoto su input vuoto', () => {
    expect(pickLocalized(undefined)).toBe('');
  });
  it('gestisce array di altTitles', () => {
    const alt: MdLocalizedString[] = [{ en: 'Vagabond' }, { ja: 'バガボンド' }];
    expect(pickLocalized(alt, ['it', 'en'])).toBe('Vagabond');
  });
});

describe('pickJpTitle', () => {
  it('preferisce title.ja', () => {
    expect(pickJpTitle({ en: 'Vagabond', ja: 'バガボンド' }, [])).toBe('バガボンド');
  });
  it('cerca altTitles.ja se main non ha ja', () => {
    expect(pickJpTitle({ en: 'X' }, [{ ja: '日本' }])).toBe('日本');
  });
  it('vuoto se non c\'è ja da nessuna parte', () => {
    expect(pickJpTitle({ en: 'X' }, [{ ko: '한국' }])).toBe('');
  });
});

describe('mapManga', () => {
  const sample: MdManga = {
    id: 'abc',
    type: 'manga',
    attributes: {
      title: { it: 'Vagabondo', en: 'Vagabond', ja: 'バガボンド' },
      altTitles: [{ ja: 'バガボンド' }],
      description: { it: 'Storia italiana', en: 'English' },
      originalLanguage: 'ja',
      status: 'hiatus',
      year: 1998,
      contentRating: 'safe',
      tags: [
        { id: 't1', type: 'tag', attributes: { name: { it: 'Azione', en: 'Action' }, group: 'genre' } },
        { id: 't2', type: 'tag', attributes: { name: { en: 'Drama' }, group: 'theme' } },
        { id: 't3', type: 'tag', attributes: { name: { en: 'Long Strip' }, group: 'format' } },
      ],
      followedCount: 99000,
      rating: { bayesian: 9.2 },
    },
    relationships: [
      { id: 'auth1', type: 'author', attributes: { name: 'Inoue' } },
      { id: 'cov1',  type: 'cover_art', attributes: { fileName: 'cover.jpg' } },
    ],
  };

  it('preferisce titolo italiano', () => {
    expect(mapManga(sample).title).toBe('Vagabondo');
  });
  it('estrae jp title', () => {
    expect(mapManga(sample).jp).toBe('バガボンド');
  });
  it('mappa autore e cover file', () => {
    const m = mapManga(sample);
    expect(m.author).toBe('Inoue');
    expect(m.coverFile).toBe('cover.jpg');
  });
  it('include genres+themes ma esclude format', () => {
    const m = mapManga(sample);
    expect(m.genres).toEqual(['Azione', 'Drama']);
  });
  it('declassa pornographic a erotica', () => {
    const porn = { ...sample, attributes: { ...sample.attributes, contentRating: 'pornographic' as const } };
    expect(mapManga(porn).contentRating).toBe('erotica');
  });
  it('coverFile null se non c\'è relationship', () => {
    const noCover = { ...sample, relationships: [{ id: 'auth1', type: 'author', attributes: { name: 'Inoue' } }] };
    expect(mapManga(noCover).coverFile).toBeNull();
  });
});

describe('mapChapter', () => {
  it('estrae numero, title, volume, mangaId', () => {
    const c: MdChapter = {
      id: 'ch1', type: 'chapter',
      attributes: { chapter: '142', title: 'Il vento', volume: '15', publishAt: '2024-01-01T00:00:00Z', pages: 24, translatedLanguage: 'it' },
      relationships: [{ id: 'm1', type: 'manga' }],
    };
    const out = mapChapter(c);
    expect(out.number).toBe('142');
    expect(out.title).toBe('Il vento');
    expect(out.volume).toBe('15');
    expect(out.mangaId).toBe('m1');
    expect(out.pages).toBe(24);
  });
  it('chapter null → "Oneshot"', () => {
    const c: MdChapter = {
      id: 'x', type: 'chapter',
      attributes: { chapter: null, title: null, volume: null, publishAt: '2024-01-01T00:00:00Z', pages: 30, translatedLanguage: 'it' },
      relationships: [{ id: 'm1', type: 'manga' }],
    };
    expect(mapChapter(c).number).toBe('Oneshot');
  });
});

describe('mapChapterPages', () => {
  it('costruisce ChapterPages dall\'at-home response', () => {
    const ah: MdAtHomeResponse = {
      result: 'ok',
      baseUrl: 'https://x.network',
      chapter: { hash: 'h', data: ['1.png', '2.png'], dataSaver: ['1s.jpg', '2s.jpg'] },
    };
    const out = mapChapterPages('cid', ah);
    expect(out.baseUrl).toBe('https://x.network');
    expect(out.hash).toBe('h');
    expect(out.files).toEqual(['1.png', '2.png']);
    expect(out.dataSaverFiles).toEqual(['1s.jpg', '2s.jpg']);
  });
});

describe('mapManga edge cases', () => {
  const minimal: MdManga = {
    id: 'm', type: 'manga' as const,
    attributes: {
      title: { en: 'X' },
      altTitles: [],
      description: {},
      originalLanguage: 'ja',
      status: 'ongoing' as const,
      year: null,
      contentRating: 'safe' as const,
      tags: [],
    },
    relationships: [],
  };

  it('descrizione vuota → stringa vuota', () => {
    expect(mapManga(minimal).syn).toBe('');
  });
  it('autore mancante → "Sconosciuto"', () => {
    expect(mapManga(minimal).author).toBe('Sconosciuto');
  });
  it('rating/follows mancanti → null', () => {
    expect(mapManga(minimal).ratingScore).toBeNull();
    expect(mapManga(minimal).followedCount).toBeNull();
  });
  it('jp vuoto se nessuna fonte ja', () => {
    expect(mapManga(minimal).jp).toBe('');
  });
  it('genres array vuoto se nessun tag', () => {
    expect(mapManga(minimal).genres).toEqual([]);
  });
});
