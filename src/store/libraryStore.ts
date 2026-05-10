// src/store/libraryStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface ProgressEntry {
  lastChapterId: string;
  lastPage: number;
  updatedAt: string;
}

interface LibraryState {
  savedIds: string[];
  progress: Record<string, ProgressEntry>;

  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  isInLibrary: (id: string) => boolean;
  setProgress: (mangaId: string, chapterId: string, page: number) => void;
  getProgress: (mangaId: string) => ProgressEntry | null;
  clearProgress: (mangaId: string) => void;
}

/**
 * Esportata per essere testabile in isolamento.
 * Gli UUID MangaDex salvati in v1 non risolvono più con Suwayomi (IDs ora
 * numerici). Azzeriamo savedIds e progress al primo avvio post-migrazione.
 */
export function migrateLibraryV1toV2(
  _persistedState: unknown,
  fromVersion: number,
): Partial<LibraryState> {
  if (fromVersion < 2) {
    return { savedIds: [], progress: {} };
  }
  return _persistedState as Partial<LibraryState>;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      savedIds: [],
      progress: {},

      add: (id) =>
        set((s) =>
          s.savedIds.includes(id) ? s : { savedIds: [...s.savedIds, id] },
        ),
      remove: (id) =>
        set((s) => ({ savedIds: s.savedIds.filter((x) => x !== id) })),
      toggle: (id) =>
        set((s) =>
          s.savedIds.includes(id)
            ? { savedIds: s.savedIds.filter((x) => x !== id) }
            : { savedIds: [...s.savedIds, id] },
        ),
      isInLibrary: (id) => get().savedIds.includes(id),

      setProgress: (mangaId, chapterId, page) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [mangaId]: { lastChapterId: chapterId, lastPage: page, updatedAt: new Date().toISOString() },
          },
        })),
      getProgress: (mangaId) => get().progress[mangaId] ?? null,
      clearProgress: (mangaId) =>
        set((s) => {
          const next = { ...s.progress };
          delete next[mangaId];
          return { progress: next };
        }),
    }),
    {
      name: 'yomi:library',
      version: 2,
      migrate: migrateLibraryV1toV2,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
