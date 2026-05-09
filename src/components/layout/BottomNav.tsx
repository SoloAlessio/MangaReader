// src/components/layout/BottomNav.tsx — versione mobile
import { NavLink } from 'react-router-dom';
import { Home, Library, TrendingUp, Search, type LucideIcon } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/lib/cn';

interface ItemDef { to?: string; label: string; icon: LucideIcon; onClick?: () => void }

export function BottomNav() {
  const openSearch = useUiStore((s) => s.openSearch);
  const items: ItemDef[] = [
    { to: '/',        label: 'Home',     icon: Home },
    { to: '/library', label: 'Libreria', icon: Library },
    { to: '/',        label: 'Trend',    icon: TrendingUp },
    { label: 'Cerca', icon: Search, onClick: openSearch },
  ];
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-1/95 backdrop-blur border-t border-text-primary/10 px-3 py-2 grid grid-cols-4 gap-2">
      {items.map(({ to, label, icon: Icon, onClick }, i) =>
        onClick || !to ? (
          <button
            key={i}
            onClick={onClick}
            className="flex flex-col items-center gap-1 py-1 text-text-secondary hover:text-text-primary"
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ) : (
          <NavLink
            key={i}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-1 transition-colors',
                isActive ? 'text-vermilion' : 'text-text-secondary hover:text-text-primary',
              )
            }
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  );
}
