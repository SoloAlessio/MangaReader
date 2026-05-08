// src/components/ui/Button.tsx
import { forwardRef, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  children: ReactNode;
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px] gap-2',
  md: 'h-11 px-5 text-sm gap-2.5',
  lg: 'h-14 px-7 text-base gap-3',
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-text-primary text-bg shadow-[0_8px_18px_-10px_rgb(var(--text-primary)/0.6)] ' +
    'hover:bg-vermilion-d hover:shadow-[0_14px_28px_-10px_rgb(var(--vermilion)/0.5)]',
  ghost:
    'bg-transparent text-text-primary hover:bg-text-primary/5',
  outline:
    'bg-transparent text-text-primary border border-text-primary/20 ' +
    'hover:border-text-primary hover:bg-surface-1',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', leftIcon: LeftIcon, rightIcon: RightIcon, className, children, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={{ y: -2 }}
      whileTap={{ y: 0, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold tracking-tight',
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-50 disabled:pointer-events-none',
        sizes[size], variants[variant], className,
      )}
      {...rest}
    >
      {LeftIcon && <LeftIcon className="h-4 w-4" strokeWidth={2.2} aria-hidden />}
      <span>{children}</span>
      {RightIcon && <RightIcon className="h-4 w-4" strokeWidth={2.2} aria-hidden />}
    </motion.button>
  );
});
