import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/adapters/themeAdapter';

export function ThemeToggle({ className }: { className: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`;
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} title={label} className={className}>
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
