// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTrending } from '@/hooks/useTrending';

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false, staleTime: 60_000 },
  },
});

function TrendingSmoke() {
  const { data, isLoading, error } = useTrending(3);
  if (isLoading) return <div className="font-mono text-sm text-text-tertiary">Caricamento…</div>;
  if (error)     return <div className="text-vermilion">{String(error)}</div>;
  return (
    <ul className="space-y-2">
      {data?.map((m) => (
        <li key={m.id} className="font-mono text-sm">
          {m.title} <span className="text-text-tertiary">— {m.jp || '—'}</span>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card max-w-md w-full">
          <div className="text-xs font-mono text-vermilion uppercase tracking-widest mb-1">読 · Yomi</div>
          <h1 className="font-serif text-3xl text-text-primary mb-4">Hooks OK</h1>
          <TrendingSmoke />
        </div>
      </div>
    </QueryClientProvider>
  );
}
