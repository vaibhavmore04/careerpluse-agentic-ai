import { useEffect, useRef, useState } from 'react';
import { COURSE_XP, LEVELS } from '@content/modules/courseProgress';
import { AnimatedCount } from '@/features/profile/LearningProgressUI';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  BrainCircuit,
  ChevronDown,
  Compass,
  LayoutDashboard,
  BookOpen,
  Cpu,
  Sun,
  Moon,
  Database,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserRound,
  Zap,
} from 'lucide-react';
import { useTheme } from '@/adapters/themeAdapter';
import { useLearning } from '@/services/learningStore';
import { Badge, cn } from '@/components/ui/Primitives';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const { backendMode, user, progress, progressReady, signInLocalDemo, logout } = useLearning();

  const level = LEVELS[progress.level - 1] ?? LEVELS[0];
  const account = user?.uid ?? 'guest';
  const previous = useRef<{ account: string; level: number }>();
  const [celebration, setCelebration] = useState<{ account: string; level: number }>();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!progressReady) {
      previous.current = undefined;
      return;
    }
    const before = previous.current;
    previous.current = { account, level: progress.level };
    if (before?.account === account && before.level < progress.level) {
      setCelebration({ account, level: progress.level });
    }
  }, [account, progress.level, progressReady]);

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebration(undefined), 4000);
    return () => window.clearTimeout(timer);
  }, [celebration]);

  const workspaceHref = `/learn/${progress.currentModuleId || 'mod-01'}/${progress.currentLessonId || 'les-01-01'}`;

  const navItems = [
    { to: '/', label: 'Home', icon: BrainCircuit, match: '/' },
    { to: '/roadmap', label: 'Mission Map', icon: Compass, match: '/roadmap' },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: '/dashboard' },
    { to: workspaceHref, label: 'Learning Studio', icon: BookOpen, match: '/learn' },
    { to: '/workbench', label: 'AI Lab', icon: Cpu, match: '/workbench' },
  ];

  const storageLabel =
    backendMode === 'firebase_emulator'
      ? 'Firebase Connected'
      : backendMode === 'checking'
        ? 'Checking Firebase...'
        : 'Local Demo Mode';

  return (
    <div className="min-h-screen flex flex-col bg-surface-base text-ink-primary">
      <header className="sticky top-0 z-40 border-b border-line/80 bg-surface-elevated/80 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6 lg:gap-8">
            <Link to="/" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="whitespace-nowrap text-sm font-extrabold tracking-tight text-ink-primary">
                  CareerPluse
                </div>
                <p className="text-[11px] font-medium text-ink-muted">
                  Heal Bharat Services LLP
                </p>
              </div>
            </Link>

            <nav
              className="hidden lg:flex items-center gap-1 rounded-2xl border border-line/70 bg-surface-base/60 p-1"
              aria-label="Main Navigation"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.match === '/' ? pathname === '/' : pathname.startsWith(item.match);
                return (
                  <Link
                    key={item.match}
                    to={item.to}
                    className={cn(
                      'relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-200',
                      active
                        ? 'text-violet-700 dark:text-violet-200'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-subtle/70'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={reducedMotion ? undefined : 'navbar-active-tab'}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="theme-nav-active absolute inset-0 rounded-xl"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Animated XP Counter Pill */}
            {progressReady && (
              <Link
                to="/dashboard"
                aria-label={`Experience points: ${progress.xpTotal} XP`}
                className="learning-glow hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs font-extrabold text-violet-700 dark:text-violet-300 transition-transform hover:-translate-y-0.5"
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <AnimatedCount key={account} value={progress.xpTotal} />
                <span>XP</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-card/90 text-ink-secondary hover:border-violet-500/40 hover:bg-surface-subtle hover:text-ink-primary transition-all"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Interactive Profile Dropdown */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={progressReady ? `Profile menu, ${level.name}, ${progress.xpTotal} XP` : 'Profile menu'}
                className="learning-glow flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface-card/90 px-2.5 py-1.5 text-xs font-bold text-ink-primary transition-all hover:border-violet-500/50"
              >
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-300">
                  <UserRound aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <span className="hidden md:inline max-w-[110px] truncate">
                  {user?.displayName ?? 'Guest'}
                </span>
                {progressReady && (
                  <span className="sm:hidden text-violet-600 dark:text-violet-300">
                    <AnimatedCount key={account} value={progress.xpTotal} /> XP
                  </span>
                )}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'h-3.5 w-3.5 text-ink-muted transition-transform duration-200',
                    profileMenuOpen && 'rotate-180'
                  )}
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account and mode menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-line bg-surface-elevated/95 p-3 shadow-xl backdrop-blur-xl space-y-3 z-50"
                >
                  <div className="rounded-xl border border-line bg-surface-subtle/70 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-ink-primary truncate">
                        {user?.displayName ?? 'Guest Learner'}
                      </span>
                      <Badge variant="violet">{level.name}</Badge>
                    </div>
                    {progressReady && (
                      <div className="text-[11px] font-semibold text-ink-secondary">
                        <AnimatedCount key={account} value={progress.xpTotal} /> / {COURSE_XP.toLocaleString()} XP
                      </div>
                    )}
                    <Badge
                      variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}
                      className="w-full justify-center"
                    >
                      <Database className="h-3 w-3" />
                      {storageLabel}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <Link
                      role="menuitem"
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-subtle transition-colors"
                    >
                      <UserRound className="h-3.5 w-3.5 text-violet-500" />
                      Student Profile &amp; Badges
                    </Link>
                    <Link
                      role="menuitem"
                      to="/dashboard"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-subtle transition-colors"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-cyan-500" />
                      Command Dashboard
                    </Link>
                    <Link
                      role="menuitem"
                      to="/roadmap"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-ink-primary hover:bg-surface-subtle transition-colors"
                    >
                      <Compass className="h-3.5 w-3.5 text-indigo-500" />
                      Mission Map
                    </Link>
                  </div>

                  <div className="border-t border-line pt-2">
                    {user ? (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          void logout();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    ) : (
                      backendMode === 'local_browser' && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            signInLocalDemo('Demo Learner');
                            setProfileMenuOpen(false);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-violet-600 dark:text-violet-300 hover:bg-violet-500/10 transition-colors"
                        >
                          <LogIn className="h-3.5 w-3.5" />
                          Start Demo Session
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Responsive Mobile/Tablet Navigation */}
        <nav
          aria-label="Mobile Navigation"
          className="flex lg:hidden items-center gap-1.5 overflow-x-auto border-t border-line/70 px-4 py-2"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.match === '/' ? pathname === '/' : pathname.startsWith(item.match);
            return (
              <Link
                key={item.match}
                to={item.to}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors',
                  active
                    ? 'theme-nav-active'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-50">
        {progressReady && celebration?.account === account && celebration.level === progress.level && (
          <div className="learning-reward flex items-center gap-2 rounded-xl border border-violet-500/50 bg-surface-elevated px-4 py-3 text-sm font-extrabold text-ink-primary shadow-xl">
            <Sparkles aria-hidden="true" className="h-5 w-5 text-violet-500" /> Level up: {level.name}
          </div>
        )}
      </div>
      <main className="flex-1">{children}</main>

      <footer className="border-t border-line bg-surface-elevated">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-primary">
              <span>CareerPluse — Master Program in Agentic AI & Generative AI</span>
              <Badge variant="emerald">Course Preview</Badge>
            </div>
            <p className="text-xs text-ink-muted">
              © 2026 Heal Bharat Services LLP • All 30 modules available now.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Isolated Browser Python Worker
            </span>
            <Link to="/roadmap" className="hover:text-ink-primary underline-offset-4 hover:underline">
              Full Curriculum
            </Link>
            <Link to="/workbench" className="hover:text-ink-primary underline-offset-4 hover:underline">
              AI Workbench
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
