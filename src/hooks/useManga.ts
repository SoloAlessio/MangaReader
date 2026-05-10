// src/hooks/useManga.ts
import { useQuery } from '@tanstack/react-query';
import { getManga } from '@/services/suwayomi';
import type { Manga } from '@/types/manga';

export function useManga(id: number | undefined) {
  return useQuery<Manga>({
    queryKey: ['manga', id],
    queryFn: () => getManga(id!),
    enabled: typeof id === 'number' && id > 0,
    staleTime: 60 * 60 * 1000,         // 1h
    gcTime: 24 * 60 * 60 * 1000,       // 24h
  });
}
