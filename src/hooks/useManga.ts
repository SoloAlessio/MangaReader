// src/hooks/useManga.ts
import { useQuery } from '@tanstack/react-query';
import { getManga } from '@/services/mangadex';
import type { Manga } from '@/types/manga';

export function useManga(id: string | undefined) {
  return useQuery<Manga>({
    queryKey: ['manga', id],
    queryFn: () => getManga(id!),
    enabled: Boolean(id),
    staleTime: 60 * 60 * 1000,         // 1h
    gcTime: 24 * 60 * 60 * 1000,       // 24h
  });
}
