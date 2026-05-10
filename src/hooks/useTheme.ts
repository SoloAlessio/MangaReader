// src/hooks/useTheme.ts — applica .dark a <html> in base a uiStore.theme
import { useEffect } from 'react';
import { useUiStore } from '@/store/uiStore';

export function useTheme() {
  const theme = useUiStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const wantDark =
        theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', wantDark);
    };

    apply();
    if (theme === 'system') {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  return { theme, setTheme: useUiStore.getState().setTheme, cycleTheme: useUiStore.getState().cycleTheme };
}
