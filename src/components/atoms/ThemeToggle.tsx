import { Moon, Sun } from 'lucide-react';

import { useTheme } from '@/lib/hooks/useTheme';
import { cn } from '@/lib/utils/cn';

/** Sidebar-style theme item: shows the mode you'd switch to, like Template.net's "Dark" entry. */
export function ThemeToggle({ className, compact }: { className?: string; compact?: boolean }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={cn(
        'text-foreground hover:bg-muted flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
      {!compact && (dark ? 'Light' : 'Dark')}
    </button>
  );
}
