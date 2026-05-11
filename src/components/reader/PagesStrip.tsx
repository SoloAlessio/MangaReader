// src/components/reader/PagesStrip.tsx — thumbnail reali (data-saver)
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

interface PagesStripProps {
  thumbUrls: string[];
  currentIdx: number;
  onSelect: (idx: number) => void;
}

export function PagesStrip({ thumbUrls, currentIdx, onSelect }: PagesStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  // scroll attiva nel viewport
  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLButtonElement>(`[data-idx="${currentIdx}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [currentIdx]);

  return (
    <div ref={stripRef} className="flex gap-1.5 overflow-x-auto pb-1 snap-x snap-mandatory">
      {thumbUrls.map((url, i) => (
        <button
          key={i}
          data-idx={i}
          onClick={() => onSelect(i)}
          aria-label={`Vai a pagina ${i + 1}`}
          className={cn(
            'shrink-0 w-[38px] h-[54px] rounded snap-start relative overflow-hidden transition-transform',
            'hover:-translate-y-0.5',
            i === currentIdx && 'ring-2 ring-vermilion ring-offset-1 ring-offset-black',
          )}
        >
          <img
            src={url}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
          {/* fallback se l'immagine non carica: vede solo il numero */}
          <span className={cn(
            'absolute bottom-0 right-0 px-0.5 text-[8px] font-mono leading-none rounded-tl text-white',
            i === currentIdx ? 'bg-vermilion' : 'bg-black/60',
          )}>
            {i + 1}
          </span>
          {i < currentIdx && <span className="absolute inset-0 bg-black/40" aria-hidden />}
        </button>
      ))}
    </div>
  );
}
