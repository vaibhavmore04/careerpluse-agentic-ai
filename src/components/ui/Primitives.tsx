import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { usePointerMotion, useScrollReveal } from './PremiumMotion';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function LoadingPanel({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="theme-card mx-auto my-8 w-[calc(100%-2rem)] max-w-3xl space-y-4 rounded-2xl border border-line bg-surface-card p-5 sm:p-7">
      <p className="text-sm font-semibold text-ink-secondary">{children}</p>
      <div aria-hidden="true" className="space-y-3">
        <div className="theme-skeleton h-5 w-2/5 rounded-lg" />
        <div className="theme-skeleton h-3 w-full rounded-lg" />
        <div className="theme-skeleton h-3 w-3/4 rounded-lg" />
      </div>
    </div>
  );
}

export function Card({
  children,
  className,
  interaction,
  reveal = false,
}: {
  children: ReactNode;
  className?: string;
  interaction?: 'spotlight' | 'tilt';
  reveal?: boolean;
}) {
  const pointer = usePointerMotion(Boolean(interaction));
  const ref = useScrollReveal(reveal);
  return (
    <div
      ref={ref}
      data-motion-surface={interaction}
      {...pointer}
      className={cn(
        'theme-card rounded-2xl border border-line bg-surface-card text-ink-primary shadow-sm',
        interaction && 'premium-surface',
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
  shine = false,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  variant?: 'default' | 'violet' | 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose';
  className?: string;
  shine?: boolean;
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
        shine && 'premium-shine',
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

const BUTTON_VARIANTS = {
  primary: 'theme-primary text-white',
  ink: 'bg-ink-primary text-surface-base hover:opacity-90 shadow-md shadow-slate-900/10 dark:shadow-black/30',
  secondary: 'theme-secondary border border-line-strong bg-surface-elevated text-ink-primary hover:bg-surface-subtle',
  ghost: 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
  emerald: 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm',
};
const BUTTON_SIZES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-full',
  md: 'px-5 py-2.5 text-sm rounded-full',
  lg: 'px-6 py-3 text-sm rounded-full',
};
type ButtonStyle = { variant?: keyof typeof BUTTON_VARIANTS; size?: keyof typeof BUTTON_SIZES; magnetic?: boolean };

function buttonClass(variant: keyof typeof BUTTON_VARIANTS, size: keyof typeof BUTTON_SIZES, magnetic: boolean, className?: string) {
  return cn(
    'theme-button inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500/50',
    BUTTON_VARIANTS[variant], BUTTON_SIZES[size], magnetic && 'premium-magnetic', className
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  magnetic = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyle) {
  const pointer = usePointerMotion(magnetic && !props.disabled);

  return (
    <button
      className={buttonClass(variant, size, magnetic, className)}
      {...props}
      data-motion-surface={magnetic ? 'magnet' : undefined}
      {...pointer}
    >
      {magnetic ? <span className="premium-magnetic-content">{children}</span> : children}
    </button>
  );
}

export function ButtonLink({ children, variant = 'primary', size = 'md', magnetic = false, className, ...props }: LinkProps & ButtonStyle) {
  const pointer = usePointerMotion(magnetic);
  return (
    <Link {...props} {...pointer} className={buttonClass(variant, size, magnetic, className)}
      data-motion-surface={magnetic ? 'magnet' : undefined}>
      {magnetic ? <span className="premium-magnetic-content">{children}</span> : children}
    </Link>
  );
}
