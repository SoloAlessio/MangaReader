// src/store/uiStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ReadingDirection } from '@/types/manga';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ToastEntry { id: string; message: string; jp?: string }

interface UiState {
  theme: ThemeMode;                                      // persisted
  readerZoom: number;                                    // persisted
  readerDirectionOverride: ReadingDirection | null;      // persisted
  readerFocus: boolean;                                  // NOT persisted
  searchOpen: boolean;                                   // NOT persisted
  toast: ToastEntry | null;                              // NOT persisted

  setTheme: (t: ThemeMode) => void;
  cycleTheme: () => void;
  setZoom: (delta: number) => void;
  resetZoom: () => void;
  setDirectionOverride: (d: ReadingDirection | null) => void;
  toggleFocus: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  pushToast: (message: string, jp?: string) => void;
  dismissToast: () => void;
}

const ZOOM_MIN = 0.6;
const ZOOM_MAX = 2.0;
const clampZoom = (z: number) => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: 'system',
      readerZoom: 1,
      readerDirectionOverride: null,
      readerFocus: false,
      searchOpen: false,
      toast: null,

      setTheme: (t) => set({ theme: t }),
      cycleTheme: () =>
        set((s) => ({
          theme: s.theme === 'system' ? 'light' : s.theme === 'light' ? 'dark' : 'system',
        })),
      setZoom: (delta) => set((s) => ({ readerZoom: clampZoom(s.readerZoom + delta) })),
      resetZoom: () => set({ readerZoom: 1 }),
      setDirectionOverride: (d) => set({ readerDirectionOverride: d }),
      toggleFocus: () => set((s) => ({ readerFocus: !s.readerFocus })),
      openSearch: () => set({ searchOpen: true }),
      closeSearch: () => set({ searchOpen: false }),
      pushToast: (message, jp) =>
        set({ toast: { id: crypto.randomUUID(), message, jp } }),
      dismissToast: () => set({ toast: null }),
    }),
    {
      name: 'yomi:ui',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        readerZoom: s.readerZoom,
        readerDirectionOverride: s.readerDirectionOverride,
      }),
    },
  ),
);
