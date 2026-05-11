// src/components/layout/AppShell.tsx — sidebar + main + AnimatePresence
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { ToastViewport } from '@/components/ui/Toast';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { routeTransition } from '@/lib/motion';
import { useTheme } from '@/hooks/useTheme';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useUiStore } from '@/store/uiStore';

export function AppShell() {
  const location = useLocation();
  useTheme();

  const openSearch = useUiStore((s) => s.openSearch);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const searchOpen = useUiStore((s) => s.searchOpen);

  useKeyboard((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchOpen) closeSearch();
      else openSearch();
    }
  });

  return (
    <div className="grid lg:grid-cols-[240px_1fr] xl:grid-cols-[280px_1fr] min-h-screen">
      <Sidebar />
      <main className="overflow-x-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0 bg-[linear-gradient(180deg,rgb(var(--surface-1))_0%,rgb(var(--surface-2))_100%)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={routeTransition}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav />
      <ToastViewport />
      <SearchOverlay />
    </div>
  );
}
