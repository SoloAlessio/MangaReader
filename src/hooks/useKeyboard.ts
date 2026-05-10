// src/hooks/useKeyboard.ts
import { useEffect } from 'react';

type Handler = (e: KeyboardEvent) => void;

/** Registers a keydown handler; key check left to caller. */
export function useKeyboard(handler: Handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler, enabled]);
}
