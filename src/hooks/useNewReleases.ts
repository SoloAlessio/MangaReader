// src/hooks/useNewReleases.ts
import { useQuery } from '@tanstack/react-query';
import { listNewReleases } from '@/services/mangadex';

export function useNewReleases(limit = 12) {
  return useQuery({
    queryKey: ['new-releases', limit],
    queryFn: () => listNewReleases(limit),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
