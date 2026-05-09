// src/components/layout/AdblockCard.tsx — decorativo (vedi spec §3 e §10.2)
import { Shield } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';

export function AdblockCard() {
  return (
    <div className="relative overflow-hidden rounded-lg p-3.5 bg-surface-1 border border-matcha/20"
         style={{ background: 'radial-gradient(circle at 0% 0%, rgb(var(--matcha) / 0.18), transparent 60%), rgb(var(--surface-1))' }}>
      <div className="flex items-center gap-1.5 text-xs font-semibold text-matcha tracking-[0.05em] uppercase mb-2.5">
        <Shield className="h-3.5 w-3.5" strokeWidth={2} />
        Privacy &amp; Ads
      </div>
      <div className="mb-2.5">
        <div className="font-serif text-[28px] font-bold leading-none -tracking-[0.02em] text-text-primary">
          <AnimatedNumber value={12847} />
        </div>
        <div className="text-[11px] text-text-tertiary mt-1">richieste bloccate questo mese</div>
      </div>
      <div className="h-1.5 rounded-full bg-text-primary/[0.06] overflow-hidden mb-2.5">
        <div className="h-full bg-[linear-gradient(90deg,rgb(var(--matcha)),rgb(var(--gold))_70%,rgb(var(--vermilion)))]" style={{ width: '78%' }} />
      </div>
      <div className="flex flex-col gap-1.5 text-[11.5px] text-text-secondary">
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-vermilion" />Tracker</div>
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-gold" />Pop-up</div>
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-matcha" />Banner</div>
      </div>
    </div>
  );
}
