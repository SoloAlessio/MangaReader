// src/components/search/SearchOverlay.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';
import { useSearch } from '@/hooks/useSearch';
import { useKeyboard } from '@/hooks/useKeyboard';
import { SearchBar } from './SearchBar';
import { SearchResults } from './SearchResults';
import type { Manga } from '@/types/manga';

export function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen);
  const close = useUiStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const [focusedIdx, setFocusedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const { data: results = [], isLoading } = useSearch(query);

  // Reset legittimo on-open: query e focused-idx sono local state che
  // rispecchiano una "session" di ricerca, non state derivato.
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery('');
      setFocusedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFocusedIdx(0);
  }, [results]);

  const onSelect = (m: Manga) => {
    close();
    navigate(`/manga/${m.id}`);
  };

  useKeyboard((e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusedIdx((i) => Math.min(results.length - 1, i + 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setFocusedIdx((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[focusedIdx];
      if (target) onSelect(target);
    }
  }, open);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[200] bg-text-primary/50 backdrop-blur-md grid place-items-start justify-center pt-[12vh] px-4"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            initial={{ y: -12, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -12, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[680px] bg-surface-1 rounded-lg shadow-deep overflow-hidden"
          >
            <SearchBar value={query} onChange={(e) => setQuery(e.target.value)} inputRef={inputRef} />
            <SearchResults
              results={results}
              query={query}
              isLoading={isLoading}
              focusedIdx={focusedIdx}
              onSelect={onSelect}
              onHover={setFocusedIdx}
            />
            <div className="flex gap-3.5 px-5 py-3 border-t border-text-primary/[0.06] bg-text-primary/[0.02] text-[11.5px] text-text-tertiary">
              <span>↑↓ naviga</span><span>↵ apri</span><span>⌘K chiudi</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
