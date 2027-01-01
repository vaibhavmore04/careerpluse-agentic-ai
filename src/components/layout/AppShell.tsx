import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { LEVELS } from '@content/modules/courseProgress';
import { useLearning } from '@/services/learningStore';
import { Badge } from '@/components/ui/Primitives';
import { SiteNavbar } from './SiteNavbar';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, progress, progressReady } = useLearning();
  const account = user?.uid ?? 'guest';
  const level = progress.level;
  const previous = useRef<{ account: string; level: number }>();
  const [celebration, setCelebration] = useState<{ account: string; level: number }>();
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      const transition = main.current?.animate?.([{ opacity: .82 }, { opacity: 1 }], {
        duration: 180, easing: 'ease-out',
      });
      return () => transition?.cancel();
    }
  }, [pathname]);

  useEffect(() => {
    const before = previous.current;
    previous.current = progressReady ? { account, level } : undefined;
    if (progressReady && before?.account === account && before.level < level) setCelebration({ account, level });
  }, [account, level, progressReady]);

  useEffect(() => {
    if (celebration) {
      const timer = window.setTimeout(() => setCelebration(undefined), 4000);
      return () => window.clearTimeout(timer);
    }
  }, [celebration]);

  const workspaceHref = `/learn/${progress.currentModuleId || 'mod-01'}/${progress.currentLessonId || 'les-01-01'}`;

  return (
    <div className="site-shell min-h-screen flex flex-col bg-surface-base text-ink-primary">
      <SiteNavbar workspaceHref={workspaceHref} />
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end">
        {progressReady && celebration?.account === account && celebration.level === level && (
          <div className="theme-notice learning-reward flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-extrabold text-ink-primary">
            <Sparkles aria-hidden="true" className="h-5 w-5 text-violet-500" /> Level up: {LEVELS[level - 1]?.name ?? LEVELS[0].name}
          </div>
        )}
      </div>
      <main ref={main} className="min-w-0 flex-1">{children}</main>
      <footer className="border-t border-line bg-surface-elevated">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-primary">
              <span>CareerPluse — Master Program in Agentic AI &amp; Generative AI</span>
              <Badge variant="emerald">Course Preview</Badge>
            </div>
            <p className="text-xs text-ink-muted">© 2026 Heal Bharat Services LLP • All 30 modules available now.</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" aria-hidden="true" /> Isolated Browser Python Worker
            </span>
            <Link to="/roadmap" className="hover:text-ink-primary underline-offset-4 hover:underline">Full Curriculum</Link>
            <Link to="/workbench" className="hover:text-ink-primary underline-offset-4 hover:underline">AI Workbench</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
