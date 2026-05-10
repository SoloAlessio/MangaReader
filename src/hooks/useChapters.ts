// src/hooks/useChapters.ts
import { useQuery } from '@tanstack/react-query';
import { listChapters } from '@/services/suwayomi';

export function useChapters(mangaId: number | undefined, limit = 1000, offset = 0) {
  return useQuery({
    queryKey: ['chapters', mangaId, limit, offset],
    queryFn: () => listChapters(mangaId!, limit, offset),
    enabled: typeof mangaId === 'number' && mangaId > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
