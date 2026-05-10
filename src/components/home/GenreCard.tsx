// src/components/home/GenreCard.tsx
import { motion } from 'framer-motion';
import { fadeUp } from '@/lib/motion';

interface GenreCardProps {
  kanji: string;
  name: string;
  count: number;
  bg: string;        // tailwind gradient classes
  kanjiBg: string;   // tailwind bg class
}

export function GenreCard({ kanji, name, count, bg, kanjiBg }: GenreCardProps) {
  return (
    <motion.button
      variants={fadeUp}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`grid grid-cols-[70px_1fr] gap-4 items-center p-[18px] pr-[22px] rounded-lg border border-text-primary/[0.06] cursor-pointer text-left ${bg}`}
    >
      <div className={`w-[70px] h-[70px] rounded-md grid place-items-center font-jp font-extrabold text-[38px] text-bg -tracking-[0.04em] ${kanjiBg}`}>
        {kanji}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-[19px] font-semibold -tracking-[0.015em] text-text-primary">{name}</span>
        <span className="text-xs text-text-tertiary">{count} opere</span>
      </div>
    </motion.button>
  );
}
