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
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-1/95 backdrop-blur border-t border-text-primary/10 px-2 pt-2 pb-safe grid grid-cols-4 gap-1">
      {items.map(({ to, label, icon: Icon, onClick }, i) =>
        onClick || !to ? (
          <button
            key={i}
            onClick={onClick}
            className="flex flex-col items-center justify-center gap-1 min-h-[56px] py-2 text-text-secondary hover:text-text-primary"
          >
            <Icon className="h-6 w-6" strokeWidth={2} />
            <span className="text-[11px] font-medium leading-none">{label}</span>
          </button>
        ) : (
          <NavLink
            key={i}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 min-h-[56px] py-2 transition-colors',
                isActive ? 'text-vermilion' : 'text-text-secondary hover:text-text-primary',
              )
            }
          >
            <Icon className="h-6 w-6" strokeWidth={2} />
            <span className="text-[11px] font-medium leading-none">{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  );
}
