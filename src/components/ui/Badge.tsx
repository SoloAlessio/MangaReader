// src/components/ui/Badge.tsx
import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: 'vermilion' | 'matcha' | 'gold';
}

const tones = {
  vermilion: 'bg-vermilion text-bg',
  matcha: 'bg-matcha text-bg',
  gold: 'bg-gold text-bg',
};

export function Badge({ tone = 'vermilion', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
        tones[tone], className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
