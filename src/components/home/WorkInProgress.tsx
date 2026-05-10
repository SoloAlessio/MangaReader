import { motion } from 'framer-motion';
import { fadeUp } from '@/lib/motion';

interface WorkInProgressProps {
  title: string;
  description: string;
  emoji: string;
}

export function WorkInProgress({ title, description, emoji }: WorkInProgressProps) {
  return (
    <div className="px-9 py-12 max-w-[1280px] mx-auto min-h-[calc(100vh-200px)] flex items-center justify-center">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className="text-center"
      >
        <div className="text-[120px] leading-none mb-6">{emoji}</div>
        <h1 className="font-serif text-4xl font-semibold text-text-primary mb-2">
          {title}
        </h1>
        <p className="text-text-secondary text-lg mb-8">
          {description}
        </p>
        <div className="flex items-center justify-center gap-2">
          <div className="w-2 h-2 bg-vermilion rounded-full animate-pulse" />
          <p className="text-[13px] text-text-secondary font-mono">In sviluppo</p>
          <div className="w-2 h-2 bg-vermilion rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
        </div>
      </motion.div>
    </div>
  );
}
