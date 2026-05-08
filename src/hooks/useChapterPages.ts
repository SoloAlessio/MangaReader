// src/hooks/useChapterPages.ts
import { useQuery } from '@tanstack/react-query';
import { getChapterPages } from '@/services/mangadex';
import type { ChapterPages } from '@/types/manga';

export function useChapterPages(chapterId: string | undefined) {
  return useQuery<ChapterPages>({
    queryKey: ['chapter-pages', chapterId],
    queryFn: () => getChapterPages(chapterId!),
    enabled: Boolean(chapterId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
