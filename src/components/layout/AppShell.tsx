// src/components/layout/AppShell.tsx — sidebar + main + AnimatePresence
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { ToastViewport } from '@/components/ui/Toast';
import { routeTransition } from '@/lib/motion';
import { useTheme } from '@/hooks/useTheme';

export function AppShell() {
  const location = useLocation();
  useTheme(); // applica .dark a <html>

  return (
    <div className="grid lg:grid-cols-[240px_1fr] xl:grid-cols-[280px_1fr] min-h-screen">
      <Sidebar />
      <main className="overflow-x-hidden pb-20 lg:pb-0">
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
    </div>
  );
}
