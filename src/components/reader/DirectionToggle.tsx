// src/components/reader/DirectionToggle.tsx
import { BookOpenText } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import type { ReadingDirection } from '@/types/manga';

interface DirectionToggleProps { effective: ReadingDirection }

const NEXT: Record<'auto' | 'rtl' | 'ltr', 'auto' | 'rtl' | 'ltr'> = {
  auto: 'rtl',
  rtl: 'ltr',
  ltr: 'auto',
};

export function DirectionToggle({ effective }: DirectionToggleProps) {
  const override = useUiStore((s) => s.readerDirectionOverride);
  const setOverride = useUiStore((s) => s.setDirectionOverride);
  const current: 'auto' | 'rtl' | 'ltr' = override ?? 'auto';
  const label = current === 'auto' ? `Auto (${effective.toUpperCase()})` : current.toUpperCase();

  const onClick = () => {
    const next = NEXT[current];
    setOverride(next === 'auto' ? null : next);
  };

  return (
    <button
      onClick={onClick}
      title={`Direzione: ${label}`}
      aria-label={`Direzione lettura: ${label}`}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-white/70 hover:bg-white/10 hover:text-white transition-colors"
    >
      <BookOpenText className="h-4 w-4" strokeWidth={2.2} />
      <span className="font-mono text-[11px]">{label}</span>
    </button>
  );
}
