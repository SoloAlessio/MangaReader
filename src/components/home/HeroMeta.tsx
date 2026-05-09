// src/components/home/HeroMeta.tsx
import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';

interface HeroMetaProps { totalManga: number | undefined }

export function HeroMeta({ totalManga }: HeroMetaProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-6"
    >
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">
          {totalManga ? <AnimatedNumber value={totalManga} /> : '—'}
        </span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">opere</span>
      </div>
      <div className="w-px h-7 bg-text-primary/[0.12]" />
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">96%</span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">in italiano</span>
      </div>
      <div className="w-px h-7 bg-text-primary/[0.12]" />
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">0</span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">pubblicità</span>
      </div>
    </motion.div>
  );
}
