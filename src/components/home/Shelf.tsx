// src/components/home/Shelf.tsx
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { stagger, fadeUp } from '@/lib/motion';

interface ShelfProps {
  id?: string;
  eyebrow: string;
  title: string;
  more?: ReactNode;
  children: ReactNode;
  hideIfEmpty?: boolean;
  isEmpty?: boolean;
}

export function Shelf({ id, eyebrow, title, more, children, hideIfEmpty, isEmpty }: ShelfProps) {
  if (hideIfEmpty && isEmpty) return null;
  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={stagger(0.06)}
      className="mb-14"
    >
      <motion.div variants={fadeUp} className="flex items-end justify-between gap-6 mb-5">
        <div>
          <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-1.5">
            {eyebrow}
          </div>
          <h2 className="font-serif text-[32px] font-semibold -tracking-[0.025em] leading-[1.1] text-text-primary">
            {title}
          </h2>
        </div>
        {more}
      </motion.div>
      {children}
    </motion.section>
  );
}

export function ShelfGrid({ children, cols }: { children: ReactNode; cols: string }) {
  return <div className={`grid gap-4 ${cols}`}>{children}</div>;
}

export const StaggeredItem = motion.div;
