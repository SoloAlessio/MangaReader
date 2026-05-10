// src/services/suwayomi/image-url.ts — URL builders per immagini Suwayomi
import { SUWAYOMI_BASE_URL } from '@/lib/constants';

/**
 * Normalizza un URL Suwayomi: se relativo (inizia con `/`), prepende BASE_URL.
 * Se già assoluto (http/https), lo restituisce invariato.
 */
export function absoluteSuwUrl(maybeRelative: string): string {
  if (maybeRelative.startsWith('/')) return `${SUWAYOMI_BASE_URL}${maybeRelative}`;
  return maybeRelative;
}

/**
 * URL di una pagina del reader, servita via proxy Suwayomi.
 * Il container internamente: scarica da mangaworld al primo accesso, cacha
 * localmente, serve subito a richieste successive.
 *
 * @param mangaId      ID Suwayomi del manga
 * @param sourceOrder  Indice 1-based del capitolo nella lista del source
 * @param pageNum      Indice 0-based della pagina (0..pageCount-1)
 */
export function buildPageUrl(mangaId: number, sourceOrder: number, pageNum: number): string {
  return `${SUWAYOMI_BASE_URL}/api/v1/manga/${mangaId}/chapter/${sourceOrder}/page/${pageNum}`;
}

/**
 * URL della thumbnail (cover) di un manga, via proxy Suwayomi.
 * Usato come fallback se `manga.thumbnailUrl` non è disponibile.
 */
export function buildThumbnailProxyUrl(mangaId: number): string {
  return `${SUWAYOMI_BASE_URL}/api/v1/manga/${mangaId}/thumbnail`;
}

/**
 * Restituisce un URL utilizzabile per la cover di un manga.
 * Suwayomi può ritornare:
 * - URL relativo (es. "/api/v1/manga/17/thumbnail") — prependiamo BASE_URL
 * - URL CDN assoluto — restituito invariato
 * - null — fallback al proxy
 */
export function resolveThumbnailUrl(mangaId: number, thumbnailUrl: string | null): string {
  if (!thumbnailUrl) return buildThumbnailProxyUrl(mangaId);
  return absoluteSuwUrl(thumbnailUrl);
}
