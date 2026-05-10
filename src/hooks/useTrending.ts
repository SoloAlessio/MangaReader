// src/hooks/useTrending.ts
import { useQuery } from '@tanstack/react-query';
import { listTrending } from '@/services/suwayomi';

export function useTrending(limit = 5) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: () => listTrending(limit),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
