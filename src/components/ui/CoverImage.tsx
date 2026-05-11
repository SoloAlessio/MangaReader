// src/components/ui/CoverImage.tsx
import { useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { Manga } from '@/types/manga';
import { cn } from '@/lib/cn';
import { Skeleton } from './Skeleton';

type CoverSize = 'sm' | 'md' | 'lg' | 'xl';

interface CoverImageProps extends Omit<HTMLMotionProps<'img'>, 'src'> {
  manga: Pick<Manga, 'id' | 'thumbnailUrl' | 'title' | 'jp' | 'genres'>;
  size: CoverSize;
  rounded?: string;
  priority?: boolean;
}

function fallbackKanji(manga: Pick<Manga, 'jp' | 'title'>): string {
  if (manga.jp && manga.jp.length > 0) return manga.jp[0]!;
  if (manga.title && manga.title.length > 0) return manga.title[0]!;
  return '読';
}

function fallbackHue(id: number): number {
  const s = String(id);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function CoverImage({ manga, rounded = 'rounded-md', className, priority = false, ...rest }: CoverImageProps) {
  const url = manga.thumbnailUrl;
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(url ? 'loading' : 'error');

  if (state === 'error' || !url) {
    const hue = fallbackHue(manga.id);
    return (
      <div
        className={cn('relative overflow-hidden grid place-items-center', rounded, className)}
        style={{
          background: `radial-gradient(circle at 30% 30%, hsl(${hue} 40% 35%), hsl(${(hue + 30) % 360} 30% 18%))`,
        }}
        aria-label={manga.title}
      >
        <span className="font-jp font-bold text-bg/90 text-[clamp(28px,12cqw,72px)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
              style={{ containerType: 'inline-size' as never }}>
          {fallbackKanji(manga)}
        </span>
        <span className="absolute bottom-2 left-2 right-2 text-bg/95 font-serif text-sm leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          {manga.title}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden', rounded, className)}>
      {state === 'loading' && <Skeleton className="absolute inset-0" />}
      <motion.img
        src={url}
        alt={manga.title}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        initial={{ opacity: 0 }}
        animate={{ opacity: state === 'loaded' ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 h-full w-full object-cover"
        {...rest}
      />
    </div>
  );
}
