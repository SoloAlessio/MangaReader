// src/components/reader/ZoomControls.tsx
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

export function ZoomControls() {
  const zoom = useUiStore((s) => s.readerZoom);
  const setZoom = useUiStore((s) => s.setZoom);

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setZoom(-0.1)}
        aria-label="Zoom out"
        className="h-9 w-9 rounded-full grid place-items-center text-white/70 hover:bg-white/10 hover:text-white transition-colors"
      >
        <ZoomOut className="h-4 w-4" strokeWidth={2.2} />
      </button>
      <span className="font-mono text-[11.5px] text-white/70 px-2 min-w-[42px] text-center tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <button
        onClick={() => setZoom(0.1)}
        aria-label="Zoom in"
        className="h-9 w-9 rounded-full grid place-items-center text-white/70 hover:bg-white/10 hover:text-white transition-colors"
      >
        <ZoomIn className="h-4 w-4" strokeWidth={2.2} />
      </button>
    </div>
  );
}
