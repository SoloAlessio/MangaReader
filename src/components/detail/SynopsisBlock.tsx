// src/components/detail/SynopsisBlock.tsx
import { DropCap } from '@/components/ui/DropCap';

interface SynopsisBlockProps { syn: string }

export function SynopsisBlock({ syn }: SynopsisBlockProps) {
  if (!syn) return null;
  const first = syn[0]!;
  const rest = syn.slice(1);
  return (
    <div className="mb-7">
      <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-2.5">
        あらすじ · Sinossi
      </div>
      <p className="text-[15px] leading-[1.7] text-text-secondary max-w-[56ch]">
        <DropCap>{first}</DropCap>
        {rest}
      </p>
    </div>
  );
}
