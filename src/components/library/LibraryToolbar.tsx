// src/components/library/LibraryToolbar.tsx
import { ListFilter } from 'lucide-react';
import { cn } from '@/lib/cn';

export type LibFilter = 'all' | 'reading' | 'completed' | 'unstarted';

interface LibraryToolbarProps {
  filter: LibFilter;
  onChange: (f: LibFilter) => void;
  total: number;
}

const TABS: Array<{ id: LibFilter; label: string }> = [
  { id: 'all',        label: 'Tutte' },
  { id: 'reading',    label: 'In corso' },
  { id: 'completed',  label: 'Completate' },
  { id: 'unstarted',  label: 'Da leggere' },
];

export function LibraryToolbar({ filter, onChange, total }: LibraryToolbarProps) {
  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-surface-1 rounded-full border border-text-primary/[0.06] w-fit max-w-full overflow-x-auto">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'px-4 py-2 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap',
            filter === t.id
              ? 'bg-text-primary text-bg'
              : 'text-text-secondary hover:text-text-primary hover:bg-text-primary/[0.04]',
          )}
        >
          {t.label}
        </button>
      ))}
      <div className="w-px h-5.5 bg-text-primary/10 mx-1.5" />
      <button className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-text-secondary hover:text-text-primary rounded-full whitespace-nowrap">
        <ListFilter className="h-3.5 w-3.5" strokeWidth={2} />
        {total} opere
      </button>
    </div>
  );
}
