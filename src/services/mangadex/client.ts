// src/services/mangadex/client.ts — fetch wrapper, qs builder, error class
import { MANGADEX_API } from '@/lib/constants';

export class MangaDexError extends Error {
  status: number;
  retryAfter?: number;
  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

/** Builds query string handling repeated keys (`includes[]=cover_art&includes[]=author`). */
export function buildQs(params: Record<string, string | number | boolean | string[] | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      for (const item of v) sp.append(k, String(item));
    } else {
      sp.append(k, String(v));
    }
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function mdFetch<T>(path: string, params: Record<string, unknown> = {}): Promise<T> {
  const url = MANGADEX_API + path + buildQs(params as never);
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const ra = res.headers.get('retry-after');
    throw new MangaDexError(
      `MangaDex ${res.status} on ${path}`,
      res.status,
      ra ? Number(ra) : undefined,
    );
  }
  return res.json() as Promise<T>;
}
