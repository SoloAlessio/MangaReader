// src/services/suwayomi/__tests__/mappers.test.ts
import { describe, it, expect } from 'vitest';
import {
  mapStatus,
  detectJpTitle,
  mapManga,
  mapChapter,
  mapChapterPages,
  parseUploadDate,
} from '../mappers';
import type { SuwManga, SuwChapter } from '../types';

describe('mapStatus', () => {
  it('ONGOING → ongoing', () => expect(mapStatus('ONGOING')).toBe('ongoing'));
  it('PUBLISHING → ongoing (alias)', () => expect(mapStatus('PUBLISHING')).toBe('ongoing'));
  it('COMPLETED → completed', () => expect(mapStatus('COMPLETED')).toBe('completed'));
  it('HIATUS → hiatus', () => expect(mapStatus('HIATUS')).toBe('hiatus'));
  it('ON_HIATUS → hiatus (alias)', () => expect(mapStatus('ON_HIATUS')).toBe('hiatus'));
  it('CANCELLED → cancelled', () => expect(mapStatus('CANCELLED')).toBe('cancelled'));
  it('null → unknown', () => expect(mapStatus(null)).toBe('unknown'));
  it('foo → unknown', () => expect(mapStatus('foo')).toBe('unknown'));
});

describe('detectJpTitle', () => {
  it('riconosce titolo con kanji', () => {
    expect(detectJpTitle('ナルト', [])).toBe('ナルト');
  });
  it('cerca in altTitles se main è solo latino', () => {
    expect(detectJpTitle('Naruto', ['ナルト'])).toBe('ナルト');
  });
  it('vuoto se nessun JP rilevato', () => {
    expect(detectJpTitle('Naruto', ['Naruto Shippuden'])).toBe('');
  });
});

describe('parseUploadDate', () => {
  it('converte ms epoch string a ISO', () => {
    const iso = parseUploadDate('1701234567890');
    expect(iso).toBe(new Date(1701234567890).toISOString());
  });
  it('passa attraverso ISO valido', () => {
    expect(parseUploadDate('2024-01-01T00:00:00Z')).toBe('2024-01-01T00:00:00.000Z');
  });
  it('default a epoch 0 se input vuoto', () => {
    expect(parseUploadDate('')).toBe(new Date(0).toISOString());
  });
});

describe('mapManga', () => {
  const sample: SuwManga = {
    id: 42,
    sourceId: '1998944621',
    title: 'Naruto',
    thumbnailUrl: 'https://cdn.mangaworld.example/naruto.jpg',
    realUrl: 'https://www.mangaworld.mx/manga/naruto',
    description: 'Storia di un ninja',
    genre: ['Action', 'Adventure'],
    author: 'Masashi Kishimoto',
    artist: 'Masashi Kishimoto',
    status: 'COMPLETED',
    initialized: true,
  };

  it('mappa i campi base', () => {
    const m = mapManga(sample);
    expect(m.id).toBe(42);
    expect(m.title).toBe('Naruto');
    expect(m.author).toBe('Masashi Kishimoto');
    expect(m.status).toBe('completed');
    expect(m.genres).toEqual(['Action', 'Adventure']);
  });
  it('preferisce thumbnailUrl assoluto se presente', () => {
    expect(mapManga(sample).thumbnailUrl).toBe('https://cdn.mangaworld.example/naruto.jpg');
  });
  it('thumbnailUrl relativo viene risolto con BASE_URL', () => {
    const rel = { ...sample, thumbnailUrl: '/api/v1/manga/42/thumbnail' };
    expect(mapManga(rel).thumbnailUrl).toBe('http://localhost:4567/api/v1/manga/42/thumbnail');
  });
  it('fallback al proxy se thumbnailUrl è null', () => {
    const noCover = { ...sample, thumbnailUrl: null };
    expect(mapManga(noCover).thumbnailUrl).toBe(
      'http://localhost:4567/api/v1/manga/42/thumbnail',
    );
  });
  it('autore mancante → "Sconosciuto"', () => {
    const noAuthor = { ...sample, author: null };
    expect(mapManga(noAuthor).author).toBe('Sconosciuto');
  });
  it('description vuota → stringa vuota', () => {
    const noDesc = { ...sample, description: null };
    expect(mapManga(noDesc).syn).toBe('');
  });
});

describe('mapChapter', () => {
  it('mappa numero, title, sourceOrder, publishAt', () => {
    const c: SuwChapter = {
      id: 1001,
      mangaId: 42,
      name: 'Il vento del Kyushu',
      chapterNumber: 142,
      sourceOrder: 141,
      uploadDate: '1701234567890',
      pageCount: 24,
      isRead: false,
    };
    const out = mapChapter(c);
    expect(out.id).toBe(1001);
    expect(out.mangaId).toBe(42);
    expect(out.number).toBe('142');
    expect(out.title).toBe('Il vento del Kyushu');
    expect(out.sourceOrder).toBe(141);
    expect(out.pages).toBe(24);
    expect(out.publishAt).toBe(new Date(1701234567890).toISOString());
  });
  it('chapterNumber decimale → "12.5"', () => {
    const c: SuwChapter = {
      id: 2, mangaId: 1, name: null, chapterNumber: 12.5, sourceOrder: 11,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).number).toBe('12.5');
  });
  it('name vuoto → title null', () => {
    const c: SuwChapter = {
      id: 3, mangaId: 1, name: '   ', chapterNumber: 1, sourceOrder: 1,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).title).toBeNull();
  });
  it('pageCount 0 → pages null', () => {
    const c: SuwChapter = {
      id: 4, mangaId: 1, name: null, chapterNumber: 1, sourceOrder: 1,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).pages).toBeNull();
  });
  it('pageCount -1 (non fetchato) → pages null', () => {
    const c: SuwChapter = {
      id: 5, mangaId: 1, name: null, chapterNumber: 1, sourceOrder: 1,
      uploadDate: '0', pageCount: -1, isRead: false,
    };
    expect(mapChapter(c).pages).toBeNull();
  });
});

describe('mapChapterPages', () => {
  it('costruisce ChapterPages dall\'array URLs assoluti', () => {
    const out = mapChapterPages(123, [
      'http://localhost:4567/api/v1/manga/42/chapter/1/page/0',
      'http://localhost:4567/api/v1/manga/42/chapter/1/page/1',
    ]);
    expect(out.chapterId).toBe(123);
    expect(out.count).toBe(2);
    expect(out.urls.length).toBe(2);
  });
  it('prepende BASE_URL a URLs relativi', () => {
    const out = mapChapterPages(123, [
      '/api/v1/manga/17/chapter/1/page/0',
      '/api/v1/manga/17/chapter/1/page/1',
    ]);
    expect(out.urls).toEqual([
      'http://localhost:4567/api/v1/manga/17/chapter/1/page/0',
      'http://localhost:4567/api/v1/manga/17/chapter/1/page/1',
    ]);
  });
  it('count 0 se array vuoto', () => {
    expect(mapChapterPages(1, []).count).toBe(0);
  });
});
