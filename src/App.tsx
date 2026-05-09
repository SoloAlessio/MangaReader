// src/App.tsx
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ReaderLayout } from '@/components/layout/ReaderLayout';

const HomePage = lazy(() => import('@/pages/HomePage'));
const LibraryPage = lazy(() => import('@/pages/LibraryPage'));
const MangaDetailPage = lazy(() => import('@/pages/MangaDetailPage'));
const ReaderPage = lazy(() => import('@/pages/ReaderPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false, staleTime: 60_000 },
  },
});

function PageFallback() {
  return <div className="p-9 font-mono text-sm text-text-tertiary">読 · Caricamento…</div>;
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index            element={<HomePage />} />
              <Route path="library"   element={<LibraryPage />} />
              <Route path="manga/:id" element={<MangaDetailPage />} />
            </Route>
            <Route element={<ReaderLayout />}>
              <Route path="reader/:mangaId/:chapterId" element={<ReaderPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
