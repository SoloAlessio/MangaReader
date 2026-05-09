// src/components/layout/SideNav.tsx
import { NavLink, type NavLinkProps } from 'react-router-dom';
import { Home, Library, TrendingUp, Sparkles, Clock, type LucideIcon } from 'lucide-react';
import { useLibrary } from '@/hooks/useLibrary';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

interface ItemDef { to: NavLinkProps['to']; label: string; icon: LucideIcon; badge?: number }

export function SideNav() {
  const { savedIds } = useLibrary();
  const items: ItemDef[] = [
    { to: '/',         label: 'Catalogo',     icon: Home },
    { to: '/library',  label: 'Libreria',     icon: Library, badge: savedIds.length },
    { to: '/?trending', label: 'Tendenze',    icon: TrendingUp },
    { to: '/?new',      label: 'Nuove uscite', icon: Sparkles },
    { to: '/?history',  label: 'Cronologia',   icon: Clock },
  ];

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={label}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
              isActive
                ? 'bg-surface-1 text-text-primary font-semibold shadow-[0_4px_12px_-4px_rgb(var(--text-primary)/0.10)]'
                : 'text-text-secondary hover:bg-text-primary/5 hover:text-text-primary',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'absolute left-[-18px] top-1/2 -translate-y-1/2 w-[3px] h-[22px] rounded-r bg-vermilion transition-opacity',
                  isActive ? 'opacity-100' : 'opacity-0',
                )}
                aria-hidden
              />
              <Icon className={cn('h-[17px] w-[17px]', isActive ? 'text-vermilion' : 'opacity-70')} strokeWidth={2} />
              <span>{label}</span>
              {Boolean(badge && badge > 0) && (
                <Badge className="ml-auto" tone="vermilion">{badge}</Badge>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
