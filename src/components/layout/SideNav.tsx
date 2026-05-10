// src/components/layout/SideNav.tsx
import { useLocation, Link } from 'react-router-dom';
import { Home, Library, TrendingUp, Sparkles, Clock, type LucideIcon } from 'lucide-react';
import { useLibrary } from '@/hooks/useLibrary';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

interface ItemDef { path: string; param?: string; label: string; icon: LucideIcon; badge?: number }

export function SideNav() {
  const { savedIds } = useLibrary();
  const { pathname, search } = useLocation();
  const params = new URLSearchParams(search);

  const items: ItemDef[] = [
    { path: '/',         label: 'Catalogo',     icon: Home },
    { path: '/library',  label: 'Libreria',     icon: Library, badge: savedIds.length },
    { path: '/', param: 'trending', label: 'Tendenze',    icon: TrendingUp },
    { path: '/', param: 'new',      label: 'Nuove uscite', icon: Sparkles },
    { path: '/', param: 'history',  label: 'Cronologia',   icon: Clock },
  ];

  const isActive = (item: ItemDef) => {
    if (pathname !== item.path) return false;
    if (item.param) return params.has(item.param);
    return !Array.from(params.keys()).some(k => ['trending', 'new', 'history'].includes(k));
  };

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const active = isActive(item);
        const href = item.param ? `/?${item.param}` : item.path;
        return (
          <Link
            key={item.label}
            to={href}
            className={cn(
              'group relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
              active
                ? 'bg-surface-1 text-text-primary font-semibold shadow-[0_4px_12px_-4px_rgb(var(--text-primary)/0.10)]'
                : 'text-text-secondary hover:bg-text-primary/5 hover:text-text-primary',
            )}
          >
            <span
              className={cn(
                'absolute left-[-18px] top-1/2 -translate-y-1/2 w-[3px] h-[22px] rounded-r bg-vermilion transition-opacity',
                active ? 'opacity-100' : 'opacity-0',
              )}
              aria-hidden
            />
            <item.icon className={cn('h-[17px] w-[17px]', active ? 'text-vermilion' : 'opacity-70')} strokeWidth={2} />
            <span>{item.label}</span>
            {Boolean(item.badge && item.badge > 0) && (
              <Badge className="ml-auto" tone="vermilion">{item.badge}</Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
