// src/components/reader/FullscreenToggle.tsx
import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export function FullscreenToggle() {
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const handler = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggle = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const Icon = isFs ? Minimize2 : Maximize2;
  return (
    <button
      onClick={toggle}
      aria-label={isFs ? 'Esci da schermo intero' : 'Schermo intero'}
      className="h-9 w-9 rounded-full grid place-items-center text-white/70 hover:bg-white/10 hover:text-white transition-colors"
    >
      <Icon className="h-4 w-4" strokeWidth={2.2} />
    </button>
  );
}
