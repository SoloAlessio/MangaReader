// src/components/layout/ReaderLayout.tsx — fullscreen, no sidebar
import { Outlet } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { ToastViewport } from '@/components/ui/Toast';

export function ReaderLayout() {
  useTheme();
  return (
    <div className="fixed inset-0 bg-black flex flex-col z-40">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_30%,rgb(var(--vermilion)/0.08),transparent_50%),radial-gradient(ellipse_at_50%_90%,rgb(0_0_0/0.6),transparent_60%)]" />
      <Outlet />
      <ToastViewport />
    </div>
  );
}
