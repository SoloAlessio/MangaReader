// src/hooks/useMangaCatalog.ts
import { useQuery } from '@tanstack/react-query';
import { listManga, type ListOptions, type ListResult } from '@/services/mangadex';

/**
 * @param enabled — quando false, salta la query (utile per evitare di fare
 * GET /manga senza filtri se opts.ids è un array vuoto, che restituirebbe
 * tutto il catalogo)
 */
export function useMangaCatalog(opts: ListOptions = {}, enabled = true) {
  return useQuery<ListResult>({
    queryKey: ['catalog', opts],
    queryFn: () => listManga(opts),
    enabled,
    staleTime: 30 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
