// src/pages/ReaderPage.tsx
import { useParams } from 'react-router-dom';

export default function ReaderPage() {
  const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();
  return (
    <div className="flex-1 grid place-items-center text-bg/70">
      <div className="text-center">
        <div className="font-jp text-6xl text-vermilion mb-4">読</div>
        <div className="font-mono text-sm">Reader placeholder</div>
        <div className="font-mono text-xs text-bg/40 mt-2">{mangaId} · {chapterId}</div>
      </div>
    </div>
  );
}
