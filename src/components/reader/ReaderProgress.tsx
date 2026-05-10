// src/components/reader/ReaderProgress.tsx
interface ReaderProgressProps {
  currentPage: number;
  totalPages: number;
}

export function ReaderProgress({ currentPage, totalPages }: ReaderProgressProps) {
  const pct = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;
  return (
    <div className="grid grid-cols-[1fr_auto] gap-[18px] items-center">
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-[linear-gradient(90deg,rgb(var(--vermilion)),rgb(var(--gold)))] rounded-full transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="font-mono text-xs text-white/70 flex items-center gap-2.5 tabular-nums">
        <span aria-live="polite">{currentPage} / {totalPages}</span>
        <span className="font-jp text-vermilion">頁</span>
      </div>
    </div>
  );
}
