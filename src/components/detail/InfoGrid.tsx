// src/components/detail/InfoGrid.tsx
import type { Manga } from '@/types/manga';

interface InfoGridProps { manga: Manga }

const STATUS_LABEL: Record<Manga['status'], string> = {
  ongoing: 'In corso',
  completed: 'Completato',
  hiatus: 'In pausa',
  cancelled: 'Cancellato',
  unknown: 'Sconosciuto',
};

export function InfoGrid({ manga }: InfoGridProps) {
  const items: Array<[string, string, string?]> = [
    ['Autore', manga.author],
    ['Pubblicato', String(manga.year ?? '—')],
    ['Stato', STATUS_LABEL[manga.status], manga.status === 'completed' ? 'end' : 'live'],
    ['Genere', manga.genres[0] ?? '—'],
    ['Sorgente', 'mangaworld.mx', 'mono'],
    ['Lingua lettura', 'Italiano'],
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 mb-6 px-6 py-5 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
      {items.map(([k, v, kind]) => (
        <div key={k} className="flex flex-col gap-0.5">
          <span className="text-[11px] text-text-tertiary tracking-[0.06em] uppercase font-semibold">{k}</span>
          {kind === 'live' || kind === 'end' ? (
            <span className="text-[14px] font-medium flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${kind === 'live' ? 'bg-matcha animate-dot-glow' : 'bg-text-tertiary'}`} />
              {v}
            </span>
          ) : (
            <span className={`text-[14px] font-medium ${kind === 'mono' ? 'font-mono text-[13px]' : ''}`}>{v}</span>
          )}
        </div>
      ))}
    </div>
  );
}
