import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ChapterCountStore {
  counts: Record<string, number>;
  setCount: (mangaId: string, count: number) => void;
  getCount: (mangaId: string) => number | undefined;
}

export const useChapterCountStore = create<ChapterCountStore>()(
  persist(
    (set, get) => ({
      counts: {},
      setCount: (mangaId: string, count: number) =>
        set((state) => ({
          counts: { ...state.counts, [mangaId]: count },
        })),
      getCount: (mangaId: string) => get().counts[mangaId],
    }),
    {
      name: 'chapter-counts',
    },
  ),
);
