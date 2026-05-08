// src/hooks/useTags.ts
import { useQuery } from '@tanstack/react-query';
import { listTags } from '@/services/mangadex';

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: listTags,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
