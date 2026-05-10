// src/components/layout/ThemeToggle.tsx
import { Monitor, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { IconButton } from '@/components/ui/IconButton';

export function ThemeToggle() {
  const { theme, cycleTheme } = useTheme();
  const Icon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon;
  const label = `Tema: ${theme === 'system' ? 'sistema' : theme === 'light' ? 'chiaro' : 'scuro'}`;
  return <IconButton icon={Icon} label={label} onClick={cycleTheme} />;
}
