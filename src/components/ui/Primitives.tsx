import type { ReactNode } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'theme-card rounded-2xl border border-line bg-surface-card text-ink-primary shadow-sm',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'default',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: 'default' | 'violet' | 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose';
  className?: string;
}) {
  const variants: Record<string, string> = {
    default: 'bg-surface-subtle text-ink-secondary border-line',
    violet: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30',
    blue: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
    cyan: 'bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border-cyan-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    rose: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary:
      'theme-primary text-white',
    secondary:
      'theme-secondary border border-line-strong bg-surface-elevated text-ink-primary hover:bg-surface-subtle',
    ghost: 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
    emerald: 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2 text-sm rounded-xl',
    lg: 'px-5 py-2.5 text-sm rounded-xl',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-violet-500/60',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
