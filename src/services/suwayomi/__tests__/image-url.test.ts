// src/services/suwayomi/__tests__/image-url.test.ts
import { describe, it, expect } from 'vitest';
import {
  absoluteSuwUrl,
  buildPageUrl,
  buildThumbnailProxyUrl,
  resolveThumbnailUrl,
} from '../image-url';

describe('absoluteSuwUrl', () => {
  it('prepende BASE_URL a path relativo', () => {
    expect(absoluteSuwUrl('/api/v1/manga/17/thumbnail')).toBe(
      'http://localhost:4567/api/v1/manga/17/thumbnail',
    );
  });
  it('lascia URL assoluti http invariati', () => {
    expect(absoluteSuwUrl('https://cdn.example.com/x.jpg')).toBe(
      'https://cdn.example.com/x.jpg',
    );
  });
});

describe('buildPageUrl', () => {
  it('costruisce URL pagina con tutti i segmenti', () => {
    expect(buildPageUrl(123, 5, 0)).toBe(
      'http://localhost:4567/api/v1/manga/123/chapter/5/page/0',
    );
  });
  it('numera correttamente l\'ultima pagina', () => {
    expect(buildPageUrl(99, 1, 23)).toBe(
      'http://localhost:4567/api/v1/manga/99/chapter/1/page/23',
    );
  });
});

describe('buildThumbnailProxyUrl', () => {
  it('costruisce URL thumbnail via proxy', () => {
    expect(buildThumbnailProxyUrl(42)).toBe(
      'http://localhost:4567/api/v1/manga/42/thumbnail',
    );
  });
});

describe('resolveThumbnailUrl', () => {
  it('preferisce thumbnailUrl assoluto se presente', () => {
    expect(resolveThumbnailUrl(7, 'https://cdn.example.com/cover.jpg'))
      .toBe('https://cdn.example.com/cover.jpg');
  });
  it('prepende BASE_URL a thumbnailUrl relativo', () => {
    expect(resolveThumbnailUrl(7, '/api/v1/manga/7/thumbnail'))
      .toBe('http://localhost:4567/api/v1/manga/7/thumbnail');
  });
  it('fallback al proxy se thumbnailUrl è null', () => {
    expect(resolveThumbnailUrl(7, null)).toBe(
      'http://localhost:4567/api/v1/manga/7/thumbnail',
    );
  });
});
