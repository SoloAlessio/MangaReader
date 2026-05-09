// src/components/layout/GenrePills.tsx
import { Pill } from '@/components/ui/Pill';

const GENRES = ['Shōnen', 'Seinen', 'Shōjo', 'Slice of Life', 'Fantasy', 'Horror', 'Mecha'];

export function GenrePills() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="text-[11px] font-semibold text-text-tertiary tracking-[0.12em] uppercase px-1.5">
        Generi
      </div>
      <div className="flex flex-wrap gap-1.5 px-1">
        {GENRES.map((g) => (
          <Pill key={g} size="sm" className="cursor-pointer">{g}</Pill>
        ))}
      </div>
    </div>
  );
}
