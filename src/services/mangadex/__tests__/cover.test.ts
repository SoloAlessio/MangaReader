import { describe, it, expect } from 'vitest';
import { buildCoverUrl, coverUrlFor } from '../cover';

describe('cover', () => {
  it('build URL 256 per size sm/md', () => {
    expect(buildCoverUrl('abc', 'cover.jpg', 'sm'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.256.jpg');
    expect(buildCoverUrl('abc', 'cover.jpg', 'md'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.256.jpg');
  });
  it('build URL 512 per size lg/xl', () => {
    expect(buildCoverUrl('abc', 'cover.jpg', 'lg'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.512.jpg');
  });
  it('coverUrlFor restituisce null se manca coverFile', () => {
    expect(coverUrlFor({ id: 'x', coverFile: null }, 'md')).toBeNull();
  });
  it('coverUrlFor compone URL valido', () => {
    expect(coverUrlFor({ id: 'x', coverFile: 'a.jpg' }, 'lg'))
      .toBe('https://uploads.mangadex.org/covers/x/a.jpg.512.jpg');
  });
});
