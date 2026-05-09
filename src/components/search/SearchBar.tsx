// src/components/search/SearchBar.tsx
import { Search as SearchIcon } from 'lucide-react';
import { type ChangeEventHandler, type RefObject } from 'react';

interface SearchBarProps {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function SearchBar({ value, onChange, inputRef }: SearchBarProps) {
  return (
    <div className="flex items-center gap-3.5 px-5 py-4 border-b border-text-primary/[0.06]">
      <SearchIcon className="h-[18px] w-[18px] text-text-tertiary" strokeWidth={2.2} />
      <input
        ref={inputRef}
        value={value}
        onChange={onChange}
        autoComplete="off"
        placeholder="Cerca tra il catalogo italiano…"
        className="flex-1 text-base font-medium bg-transparent border-0 outline-0 placeholder:text-text-tertiary/70"
      />
      <kbd className="font-mono text-[11px] px-2 py-0.5 bg-text-primary/[0.06] rounded text-text-secondary">ESC</kbd>
    </div>
  );
}
