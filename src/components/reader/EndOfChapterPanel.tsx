// src/components/reader/EndOfChapterPanel.tsx
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Library } from 'lucide-react';
import { motion } from 'framer-motion';

interface EndOfChapterPanelProps {
  mangaId: string;
  chapterNumber: string;
  nextChapterId: string | null;
}

export function EndOfChapterPanel({ mangaId, chapterNumber, nextChapterId }: EndOfChapterPanelProps) {
  const navigate = useNavigate();
  const onNext = () => {
    if (nextChapterId) navigate(`/reader/${mangaId}/${nextChapterId}?page=1`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 grid place-items-center bg-black/80 backdrop-blur-sm"
    >
      <div className="text-center max-w-md px-6">
        <div className="font-jp text-[120px] leading-none text-vermilion mb-4">完</div>
        <h2 className="font-serif text-3xl text-white mb-2">
          {nextChapterId ? `Hai finito il capitolo ${chapterNumber}` : 'Sei in pari!'}
        </h2>
        <p className="text-white/60 text-sm mb-7">
          {nextChapterId
            ? 'Vuoi continuare con il prossimo?'
            : 'Non ci sono altri capitoli pubblicati in italiano per questa opera.'}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          {nextChapterId && (
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-vermilion text-white font-semibold hover:bg-vermilion-l transition-colors"
            >
              Capitolo successivo <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          )}
          <Link
            to={`/manga/${mangaId}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-transparent text-white border border-white/20 font-semibold hover:bg-white/5 transition-colors"
          >
            <Library className="h-4 w-4" strokeWidth={2} />
            Torna al manga
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
