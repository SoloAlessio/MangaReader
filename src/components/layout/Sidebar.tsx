// src/components/layout/Sidebar.tsx
import { Logo } from './Logo';
import { SideNav } from './SideNav';
import { GenrePills } from './GenrePills';
import { AdblockCard } from './AdblockCard';
import { ThemeToggle } from './ThemeToggle';

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col gap-[18px] py-6 px-[18px] border-r border-text-primary/[0.06] overflow-y-auto bg-[linear-gradient(180deg,rgb(var(--surface-1))_0%,rgb(var(--surface-2))_100%)]">
      <Logo />
      <SideNav />
      <div className="h-px bg-text-primary/[0.08]" />
      <GenrePills />
      <div className="h-px bg-text-primary/[0.08]" />
      <div className="mt-auto">
        <AdblockCard />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] text-text-tertiary tracking-[0.05em]">Tema</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
