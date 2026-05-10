// src/hooks/useSearch.ts
import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { searchManga } from '@/services/suwayomi';
import { SEARCH_DEBOUNCE_MS } from '@/lib/constants';

export function useSearch(rawQuery: string) {
  const [debounced, setDebounced] = useState(rawQuery);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(rawQuery), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const query = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => searchManga(debounced, 8),
    enabled: debounced.trim().length > 0,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  return { ...query, debouncedQuery: debounced };
}
