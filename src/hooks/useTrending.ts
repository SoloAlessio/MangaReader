// src/hooks/useTrending.ts
import { useQuery } from '@tanstack/react-query';
import { listTrending } from '@/services/suwayomi';
import type { Manga } from '@/types/manga';

const SKELETON_TRENDING: Manga[] = Array.from({ length: 5 }, (_, i) => ({
  id: -(i + 1),
  sourceId: '',
  realUrl: null,
  title: '',
  jp: '',
  altTitles: [],
  author: '',
  artist: '',
  year: null,
  status: 'unknown',
  contentRating: 'safe',
  genres: [],
  syn: '',
  thumbnailUrl: null,
}));

export function useTrending(limit = 5) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: () => listTrending(limit),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    placeholderData: SKELETON_TRENDING.slice(0, limit),
  });
}
