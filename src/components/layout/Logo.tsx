// src/components/layout/Logo.tsx
import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 px-1 pb-3.5 border-b border-dashed border-text-primary/10">
      <div className="relative w-[46px] h-[46px] bg-vermilion rounded-md grid place-items-center -rotate-2 shadow-[0_6px_16px_-8px_rgb(var(--vermilion)/0.6)]">
        <span className="absolute inset-[3px] border border-bg/30 rounded-sm pointer-events-none" />
        <span className="font-jp text-bg text-[22px] font-extrabold -tracking-[0.02em] drop-shadow-[0_1px_0_rgba(0,0,0,0.15)]">読</span>
      </div>
      <div>
        <div className="font-serif text-[22px] font-bold -tracking-[0.02em] text-text-primary">Yomi</div>
        <div className="font-mono text-[11px] text-text-tertiary tracking-[0.05em]">読み · v1.0</div>
      </div>
    </Link>
  );
}
