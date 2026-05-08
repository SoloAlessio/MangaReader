// src/components/ui/Skeleton.tsx
import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

const rounded = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function Skeleton({ className, rounded: r = 'md', ...rest }: SkeletonProps) {
  return (
    <div
      className={cn(
        'bg-[linear-gradient(90deg,rgb(var(--surface-2))_0%,rgb(var(--surface-1))_50%,rgb(var(--surface-2))_100%)]',
        'bg-[length:200%_100%] animate-shimmer',
        rounded[r], className,
      )}
      aria-hidden
      {...rest}
    />
  );
}
