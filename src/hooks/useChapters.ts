// src/hooks/useChapters.ts
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listChapters } from '@/services/suwayomi';
import { useChapterCountStore } from '@/store/chapterCountStore';

export function useChapters(mangaId: number | undefined, limit = 1000, offset = 0) {
  const setCount = useChapterCountStore((s) => s.setCount);

  const query = useQuery({
    queryKey: ['chapters', mangaId, limit, offset],
    queryFn: () => listChapters(mangaId!, limit, offset),
    enabled: typeof mangaId === 'number' && mangaId > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });

  useEffect(() => {
    if (query.data && mangaId !== undefined) {
      setCount(String(mangaId), query.data.total);
    }
  }, [query.data, mangaId, setCount]);

  return query;
}
