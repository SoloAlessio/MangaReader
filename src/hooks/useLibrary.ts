// src/hooks/useLibrary.ts
import { useLibraryStore } from '@/store/libraryStore';

export function useLibrary() {
  const savedIds = useLibraryStore((s) => s.savedIds);
  const toggle = useLibraryStore((s) => s.toggle);
  const isInLibrary = (id: string) => savedIds.includes(id);
  return { savedIds, toggle, isInLibrary };
}
