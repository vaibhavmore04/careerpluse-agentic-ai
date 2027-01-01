import { useEffect, useRef, useState } from 'react';
import { COURSE_XP, LEVELS } from '@content/modules/courseProgress';
import { AnimatedCount } from '@/features/profile/LearningProgressUI';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Compass,
  LayoutDashboard,
  Database,
  LogIn,
  LogOut,
  UserRound,
  Zap,
} from 'lucide-react';
import { useLearning } from '@/services/learningStore';
import { Badge, cn } from '@/components/ui/Primitives';
import { usePointerMotion } from '@/components/ui/PremiumMotion';
import { isActivePage, learningNavigation } from './learningNavigation';
import { ThemeToggle } from './ThemeToggle';
import { BrandMark } from './BrandMark';
import './siteNavbar.css';

function NavbarTab({ to, label, icon: Icon, active }: ReturnType<typeof learningNavigation>[number] & { active: boolean }) {
  const pointer = usePointerMotion(true);
  const reducedMotion = useReducedMotion();
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} className="floating-tab"
      data-motion-surface="magnet" {...pointer}>
      {active && (
        <motion.span aria-hidden="true" className="floating-tab-indicator"
          layoutId={reducedMotion ? undefined : 'active-tab'} initial={false}
          transition={{ type: 'spring', stiffness: 440, damping: 38 }} />
      )}
      <span className="floating-tab-label premium-magnetic-content">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {label}
      </span>
    </Link>
  );
}

export function SiteNavbar({ workspaceHref }: { workspaceHref: string }) {
  const location = useLocation();
  const { backendMode, user, progress, progressReady, signInLocalDemo, logout } = useLearning();

  const level = LEVELS[progress.level - 1] ?? LEVELS[0];
  const account = user?.uid ?? 'guest';
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const sync = () => header.toggleAttribute('data-compact', window.scrollY > 44);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);

  useEffect(() => {
    setProfileMenuOpen(false);
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && active && nav.scrollWidth > nav.clientWidth) {
      const delta = active.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      if (delta < 0 || delta + active.offsetWidth > nav.clientWidth) {
        nav.scrollLeft += delta - (nav.clientWidth - active.offsetWidth) / 2;
      }
    }
  }, [location.key]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        menuRef.current?.querySelector('button')?.focus();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileMenuOpen]);

  const storageLabel =
    backendMode === 'firebase_emulator'
      ? 'Firebase Connected'
      : backendMode === 'checking'
        ? 'Checking Firebase...'
        : 'Local Demo Mode';

  return (
      <header ref={headerRef} className="site-header floating-site-header sticky z-40">
        <div className="landing-nav-layout">
            <Link to="/" className="group flex items-center gap-2.5">
              <BrandMark />
              <div className="leading-tight">
                <div className="whitespace-nowrap text-sm font-extrabold tracking-tight text-ink-primary">
                  CareerPluse
                </div>
                <p className="careerpluse-byline">
                  By Heal Bharat Services LLP
                </p>
              </div>
            </Link>

            <LayoutGroup id="main-navigation">
              <motion.nav ref={navRef} layoutScroll className="landing-nav-links" aria-label="Main Navigation">
                {learningNavigation(workspaceHref).map(item => (
                  <NavbarTab key={item.match} {...item} active={isActivePage(location.pathname, item.match)} />
                ))}
              </motion.nav>
            </LayoutGroup>

          <div className="landing-nav-actions flex items-center gap-2 sm:gap-3">
            {/* Animated XP Counter Pill */}
            {progressReady && (
              <Link
                to="/dashboard"
                aria-label={`Experience points: ${progress.xpTotal} XP`}
                className="floating-xp learning-glow hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-extrabold"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <AnimatedCount key={account} value={progress.xpTotal} />
                <span>XP</span>
              </Link>
            )}

            <ThemeToggle className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-card text-ink-secondary hover:border-blue-600/40 hover:bg-surface-subtle hover:text-ink-primary transition-colors" />

            {/* Interactive Profile Dropdown */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={progressReady ? `Profile menu, ${level.name}, ${progress.xpTotal} XP` : 'Profile menu'}
                className={cn('learning-glow flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-surface-card px-2.5 py-1.5 text-xs font-bold text-ink-primary transition-colors hover:border-blue-600/40',
                  location.pathname === '/profile' && 'theme-nav-active')}
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                  <UserRound aria-hidden="true" className="h-3.5 w-3.5" />
                </span>
                <span className="hidden md:inline lg:hidden xl:inline max-w-[110px] truncate">
                  {user?.displayName ?? 'Guest'}
                </span>
                {progressReady && (
                  <span className="sm:hidden text-blue-700 dark:text-blue-300">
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
                  className="floating-account absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border p-3 space-y-3 z-50"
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
                    <NavLink
                      role="menuitem"
                      to="/profile"
                      onClick={() => setProfileMenuOpen(false)}
                      className={({ isActive }) => cn('flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                        isActive ? 'theme-nav-active' : 'text-ink-primary hover:bg-surface-subtle')}
                    >
                      <UserRound className="h-3.5 w-3.5 text-violet-500" />
                      Student Profile &amp; Badges
                    </NavLink>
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

      </header>
  );
}
