// src/components/ui/Pill.tsx
import { type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'vermilion' | 'matcha' | 'ink';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const tones = {
  default: 'bg-text-primary/5 text-text-secondary hover:bg-surface-1 hover:text-text-primary',
  vermilion: 'bg-vermilion text-bg',
  matcha: 'bg-matcha/15 text-matcha',
  ink: 'bg-text-primary text-bg',
};

const sizes = {
  sm: 'px-2.5 py-1 text-[11px]',
  md: 'px-3.5 py-1.5 text-xs',
};

export function Pill({ tone = 'default', size = 'md', className, children, ...rest }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full transition-colors',
        'border border-transparent',
        tones[tone], sizes[size], className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
