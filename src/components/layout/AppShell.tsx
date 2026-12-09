import { Link, useLocation } from 'react-router-dom';
import {
  BrainCircuit,
  Compass,
  LayoutDashboard,
  BookOpen,
  Cpu,
  Sun,
  Moon,
  Languages,
  Database,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTheme, type AssistLang } from '@/adapters/themeAdapter';
import { useLearning } from '@/services/learningStore';
import { Badge, cn } from '@/components/ui/Primitives';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { theme, toggleTheme, assistLang, setAssistLang } = useTheme();
  const { backendMode, user, progress } = useLearning();

  const workspaceHref = `/learn/${progress.currentModuleId || 'mod-01'}/${progress.currentLessonId || 'les-01-01'}`;

  const navItems = [
    { to: '/', label: 'Overview', icon: BrainCircuit, match: '/' },
    { to: '/roadmap', label: 'Curriculum', icon: Compass, match: '/roadmap' },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: '/dashboard' },
    { to: workspaceHref, label: 'Learning Studio', icon: BookOpen, match: '/learn' },
    { to: '/workbench', label: 'AI Workbench', icon: Cpu, match: '/workbench' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface-base text-ink-primary">
      <header className="sticky top-0 z-40 border-b border-line bg-surface-elevated/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1.5 whitespace-nowrap text-sm font-extrabold tracking-tight text-ink-primary">
                  CareerPluse
                  <span className="whitespace-nowrap rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-violet-700 dark:text-violet-300">
                    AI Academy
                  </span>
                </div>
                <p className="text-[11px] font-medium text-ink-muted">
                  Heal Bharat Services LLP
                </p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.match === '/' ? pathname === '/' : pathname.startsWith(item.match);
                return (
                  <Link
                    key={item.match}
                    to={item.to}
                    className={cn(
                      'flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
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
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Badge
              variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}
              className="hidden sm:inline-flex"
              title={
                backendMode === 'firebase_emulator'
                  ? 'Connected to local Firebase Emulator Suite (Auth, Firestore, Functions)'
                  : 'Local Demo Mode: Firebase Emulator not detected on localhost:8080'
              }
            >
              <Database className="h-3 w-3" />
              {backendMode === 'firebase_emulator'
                ? 'Firebase Connected'
                : backendMode === 'checking'
                  ? 'Checking Firebase...'
                  : 'Local Demo Mode'}
            </Badge>

            <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-card px-2 py-1">
              <Languages className="h-3.5 w-3.5 text-ink-muted" />
              <select
                aria-label="Study Assistance Language"
                value={assistLang}
                onChange={(e) => setAssistLang(e.target.value as AssistLang)}
                className="bg-transparent text-xs font-semibold text-ink-primary focus:outline-none"
              >
                <option value="en" className="bg-surface-card text-ink-primary">
                  EN
                </option>
                <option value="hinglish" className="bg-surface-card text-ink-primary">
                  Hinglish
                </option>
                <option value="mr" className="bg-surface-card text-ink-primary">
                  मराठी
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-card text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/dashboard"
              className="hidden md:flex items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-surface-card px-3 py-1.5 text-xs font-bold text-ink-primary hover:border-violet-500/50 transition-colors"
            >
              <span>Lvl {progress.level}</span>
              <span className="text-ink-muted">•</span>
              <span className="text-violet-600 dark:text-violet-300">{progress.xpTotal} XP</span>
              {user && (
                <span className="hidden xl:inline text-ink-muted">
                  ({user.displayName.split(' ')[0]})
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Responsive Mobile/Tablet Navigation */}
        <nav
          aria-label="Mobile Navigation"
          className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-line px-4 py-2"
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
                  'flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold',
                  active
                    ? 'theme-nav-active'
                    : 'text-ink-secondary hover:bg-surface-subtle'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-line bg-surface-elevated">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-primary">
              <span>CareerPluse — Master Program in Agentic AI & Generative AI</span>
              <Badge variant="emerald">Course Preview</Badge>
            </div>
            <p className="text-xs text-ink-muted">
              © 2026 Heal Bharat Services LLP • Modules 01–02 available now; Modules 03–30 coming soon.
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
