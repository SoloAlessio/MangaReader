// src/lib/motion.ts — Framer Motion variants riutilizzabili
import type { Variants, Easing } from 'framer-motion';
import type { ReadingDirection } from '@/types/manga';

export const ease: Easing = [0.22, 1, 0.36, 1];

export const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease } },
};

export const lineRise: Variants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export const stagger = (gap = 0.05, delay = 0): Variants => ({
  hidden:  {},
  visible: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const routeTransition: Variants = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2, ease } },
};

export const pageTurnVariants = {
  enter: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? 60 : -60,
    rotateY: dir === 'rtl' ? 8 : -8,
    opacity: 0,
    filter: 'brightness(0.85)',
  }),
  center: {
    x: 0, rotateY: 0, opacity: 1, filter: 'brightness(1)',
    transition: { duration: 0.45, ease },
  },
  exit: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? -80 : 80,
    rotateY: dir === 'rtl' ? -12 : 12,
    opacity: 0,
    filter: 'brightness(0.7)',
    transition: { duration: 0.4, ease },
  }),
};

export const reducedMotionFade: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit:    { opacity: 0, transition: { duration: 0.15 } },
};
