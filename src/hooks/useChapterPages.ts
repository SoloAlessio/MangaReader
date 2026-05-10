// src/hooks/useChapterPages.ts
import { useQuery } from '@tanstack/react-query';
import { getChapterPages } from '@/services/suwayomi';
import type { ChapterPages } from '@/types/manga';

export function useChapterPages(chapterId: number | undefined) {
  return useQuery<ChapterPages>({
    queryKey: ['chapter-pages', chapterId],
    queryFn: () => getChapterPages(chapterId!),
    enabled: typeof chapterId === 'number' && chapterId > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
