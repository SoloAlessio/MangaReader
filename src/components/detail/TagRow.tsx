// src/components/detail/TagRow.tsx
import { Pill } from '@/components/ui/Pill';

interface TagRowProps { genres: string[] }

export function TagRow({ genres }: TagRowProps) {
  if (!genres.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {genres.map((g) => (
        <Pill key={g} className="cursor-pointer hover:bg-text-primary hover:text-bg hover:border-text-primary">
          {g}
        </Pill>
      ))}
    </div>
  );
}
