// src/lib/constants.ts
export const MANGADEX_API = 'https://api.mangadex.org';
export const MANGADEX_UPLOADS = 'https://uploads.mangadex.org';

export const CONTENT_RATINGS = ['safe', 'suggestive', 'erotica'] as const;

export const COVER_SIZES = {
  sm: 256,
  md: 256,
  lg: 512,
  xl: 512,
} as const;

export const SEARCH_DEBOUNCE_MS = 300;
export const PROGRESS_DEBOUNCE_MS = 800;
