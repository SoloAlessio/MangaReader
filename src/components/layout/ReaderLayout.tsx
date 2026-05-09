// src/components/layout/ReaderLayout.tsx — fullscreen, no sidebar
import { Outlet } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { ToastViewport } from '@/components/ui/Toast';

export function ReaderLayout() {
  useTheme();
  return (
    <div className="fixed inset-0 bg-black flex flex-col z-40">
      <Outlet />
      <ToastViewport />
    </div>
  );
}
