// src/hooks/useChapters.ts
import { useQuery } from '@tanstack/react-query';
import { listChapters } from '@/services/mangadex';

export function useChapters(mangaId: string | undefined, limit = 100, offset = 0) {
  return useQuery({
    queryKey: ['chapters', mangaId, limit, offset],
    queryFn: () => listChapters(mangaId!, limit, offset),
    enabled: Boolean(mangaId),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
