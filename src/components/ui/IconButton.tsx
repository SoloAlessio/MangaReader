// src/components/ui/IconButton.tsx
import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  icon: LucideIcon;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'vermilion';
}

const sizes = {
  sm: 'h-8 w-8 [&_svg]:h-4 [&_svg]:w-4',
  md: 'h-10 w-10 [&_svg]:h-[18px] [&_svg]:w-[18px]',
  lg: 'h-12 w-12 [&_svg]:h-5 [&_svg]:w-5',
};

const tones = {
  default: 'text-text-secondary hover:text-text-primary hover:bg-text-primary/5',
  vermilion: 'text-vermilion bg-vermilion/10 hover:bg-vermilion/20',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, size = 'md', tone = 'default', className, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'inline-grid place-items-center rounded-full transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-40 disabled:pointer-events-none',
        sizes[size], tones[tone], className,
      )}
      {...rest}
    >
      <Icon strokeWidth={2.2} aria-hidden />
    </motion.button>
  );
});
