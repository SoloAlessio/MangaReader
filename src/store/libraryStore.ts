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
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
