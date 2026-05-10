// src/components/ui/DropCap.tsx — capolettera vermilion
import type { ReactNode } from 'react';

interface DropCapProps { children: ReactNode }

export function DropCap({ children }: DropCapProps) {
  return (
    <span className="font-serif text-vermilion font-bold text-[3.4em] leading-[0.9] float-left mr-2 mb-[-2px] mt-1.5">
      {children}
    </span>
  );
}
