export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card">
        <div className="text-xs font-mono text-vermilion uppercase tracking-widest mb-1">読 · Yomi</div>
        <h1 className="font-serif text-3xl text-text-primary">Tailwind OK</h1>
        <p className="mt-2 text-text-secondary">washi + vermilion attivo</p>
        <button
          className="mt-4 rounded-full bg-text-primary px-4 py-2 text-bg text-sm"
          onClick={() => document.documentElement.classList.toggle('dark')}
        >
          Toggle dark
        </button>
      </div>
    </div>
  );
}
