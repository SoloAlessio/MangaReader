// src/components/reader/FocusToggle.tsx
import { Focus } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/lib/cn';

export function FocusToggle() {
  const focus = useUiStore((s) => s.readerFocus);
  const toggle = useUiStore((s) => s.toggleFocus);
  return (
    <button
      onClick={toggle}
      aria-label={focus ? 'Disattiva focus mode' : 'Attiva focus mode'}
      title="Focus mode (F)"
      className={cn(
        'h-9 w-9 rounded-full grid place-items-center transition-colors',
        focus ? 'bg-vermilion text-white' : 'text-white/70 hover:bg-white/10 hover:text-white',
      )}
    >
      <Focus className="h-4 w-4" strokeWidth={2} />
    </button>
  );
}
