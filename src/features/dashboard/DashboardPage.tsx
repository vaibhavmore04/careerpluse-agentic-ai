import { useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Cpu,
  Gamepad2,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { COURSE_MODULE_COUNT, COURSE_XP, canTakeFinal, getCompletedStages, getCourseProgress, LEVELS } from '@content/modules/courseProgress';
import { AVAILABLE_LABS, AVAILABLE_LESSONS, AVAILABLE_QUIZZES } from '@content/modules/available';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { useActivitySummary } from '@/hooks/useActivitySummary';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useLearning } from '@/services/learningStore';
import { getLessonsForModule } from '@/services/contentService';
import { Badge, Button, ButtonLink, Card, cn } from '@/components/ui/Primitives';
import { AnimatedCount, ProgressBar } from '@/features/profile/LearningProgressUI';
import { DashboardAccount } from './DashboardAccount';
import { DashboardArt } from './DashboardArt';
import { DashboardMyLearning } from './DashboardMyLearning';
import { DashboardActivity } from './DashboardActivity';
import { DashboardChallenges } from './DashboardChallenges';
import { DashboardAchievements } from './DashboardAchievements';
import { DashboardAnalytics } from './DashboardAnalytics';
import './dashboard.css';

const DASHBOARD_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'learning', label: 'My Learning', icon: BookOpen },
  { id: 'challenges', label: 'Challenges & Games', icon: Gamepad2 },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'activity', label: 'My Activity', icon: History },
  { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
] as const;

type DashboardSectionId = (typeof DASHBOARD_SECTIONS)[number]['id'];

function isDashboardSection(value: string | null): value is DashboardSectionId {
  return DASHBOARD_SECTIONS.some(section => section.id === value);
}

function CircularXpRing({ xp, max }: { xp: number; max: number }) {
  const gradientId = useId();
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, xp / Math.max(1, max)));
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="command-emblem-ring" role="progressbar" aria-label="Course XP" aria-valuemin={0} aria-valuemax={max} aria-valuenow={xp}>
      <svg viewBox="0 0 88 88" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="command-xp-track"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeOpacity={pct === 0 ? 0 : 1}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500"
        />
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--command-signal)" />
            <stop offset="100%" stopColor="var(--command-accent)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="command-xp-value"><strong><AnimatedCount value={xp} /></strong><span>/ {max.toLocaleString()} XP</span></div>
    </div>
  );
}

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const rawSection = searchParams.get('section');
  const activeSection: DashboardSectionId = isDashboardSection(rawSection) ? rawSection : 'overview';

  const selectSection = (sectionId: DashboardSectionId) => {
    const next = new URLSearchParams(searchParams);
    if (sectionId === 'overview') next.delete('section');
    else next.set('section', sectionId);
    setSearchParams(next, { replace: true });
  };

  const { data: { data: manifest } } = useCourseManifest();
  const {
    backendMode, user, progress, progressReady, signInLocalDemo, logout, setWeeklyGoal,
    resetLocalProgress, takeBadgeCelebration, syncError,
  } = useLearning();
  const summary = useActivitySummary(progress);
  const { xp, level, unlockedModuleIds, completedModuleIds } = getCourseProgress(progress);
  const finished = new Set(progress.completedLessonIds);
  const activeLesson = AVAILABLE_LESSONS.find(lesson => lesson.id === progress.currentLessonId)
    ?? AVAILABLE_LESSONS.find(lesson => unlockedModuleIds.includes(lesson.moduleId) && !finished.has(lesson.id))
    ?? AVAILABLE_LESSONS[0];
  const activeStages = getCompletedStages(progress, activeLesson.id);
  const activeModule = manifest.phases.flatMap(phase => phase.modules).find(mod => mod.id === activeLesson.moduleId);
  const moduleLessons = getLessonsForModule(activeLesson.moduleId);
  const moduleCleared = moduleLessons.filter(lesson => finished.has(lesson.id)).length;
  const bossLesson = moduleLessons.at(-1) ?? activeLesson;
  const bossCleared = completedModuleIds.includes(activeLesson.moduleId);
  const bossReady = canTakeFinal(activeLesson.moduleId, progress);
  const bossPct = moduleLessons.length > 0 ? Math.round((moduleCleared / moduleLessons.length) * 100) : 0;
  const resumeHref = `/learn/${activeLesson.moduleId}/${activeLesson.id}`;
  const displayName = user?.displayName?.trim();
  const nextLevel = LEVELS[level];
  const stageCount = LEARNING_STAGES_META.length;
  const focus = progress.weakSkillTags.length ? progress.weakSkillTags : AVAILABLE_LESSONS
    .filter(lesson => lesson.id !== activeLesson.id && unlockedModuleIds.includes(lesson.moduleId) && !finished.has(lesson.id))
    .slice(0, 2).map(lesson => lesson.title);
  const activePhase = manifest.phases.find(phase => phase.modules.some(mod => mod.id === activeLesson.moduleId)) ?? manifest.phases[0];
  const nextStage = LEARNING_STAGES_META.find(stage => !activeStages.includes(stage.key));
  const nextLessons = moduleLessons.filter(lesson => lesson.id !== activeLesson.id && !finished.has(lesson.id)).slice(0, 2);
  const recommendedActivities = [
    nextStage
      ? { label: `Complete ${nextStage.label} stage in ${activeLesson.title}`, to: resumeHref }
      : null,
    ...nextLessons.map(lesson => ({
      label: `Mission ${lesson.order}: ${lesson.title}`,
      to: `/learn/${lesson.moduleId}/${lesson.id}`,
    })),
    { label: 'Practice in AI Workbench', to: '/workbench' },
  ].filter((item): item is { label: string; to: string } => Boolean(item)).slice(0, 3);
  const coursePct = Math.round((completedModuleIds.length / COURSE_MODULE_COUNT) * 100);

  const stats: { label: string; value: number; max: number; art: 'mission' | 'shield' | 'lab' | 'brain'; tone: string; detail: string }[] = [
    {
      label: 'Missions complete',
      value: finished.size,
      max: AVAILABLE_LESSONS.length,
      art: 'mission',
      tone: 'violet',
      detail: 'Guided lessons finished',
    },
    {
      label: 'Boss Battles cleared',
      value: completedModuleIds.length,
      max: COURSE_MODULE_COUNT,
      art: 'shield',
      tone: 'amber',
      detail: `${unlockedModuleIds.length}/${COURSE_MODULE_COUNT} modules unlocked`,
    },
    {
      label: 'Coding labs passed',
      value: new Set(progress.passedLabIds.filter(id => AVAILABLE_LABS[id])).size,
      max: Object.keys(AVAILABLE_LABS).length,
      art: 'lab',
      tone: 'cyan',
      detail: 'Browser Python labs',
    },
    {
      label: 'Knowledge checks',
      value: new Set(progress.passedQuizIds.filter(id => AVAILABLE_QUIZZES[id])).size,
      max: Object.keys(AVAILABLE_QUIZZES).length,
      art: 'brain',
      tone: 'mint',
      detail: 'Assessments passed',
    },
  ];

  return (
    <div className={cn('command-dashboard mx-auto w-full max-w-7xl px-4 py-5 sm:px-6', sidebarCollapsed && 'is-collapsed')}>
      <div className="command-shell">
        {/* Compact Collapsible Sidebar (Desktop) / Compact Bar (Mobile) */}
        <aside className="command-sidebar" aria-label="Dashboard navigation">
          <div className="command-sidebar-header">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-amber-300">
                  Command Center
                </p>
                <p className="truncate text-xs font-semibold text-ink-secondary">
                  Level {level} · {xp.toLocaleString()} XP
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(prev => !prev)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!sidebarCollapsed}
              className="command-sidebar-toggle"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <div role="tablist" aria-label="Dashboard views" className="command-sidebar-nav">
            {DASHBOARD_SECTIONS.map(({ id, label, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  id={`dashboard-tab-${id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`dashboard-panel-${id}`}
                  aria-label={label}
                  title={sidebarCollapsed ? label : undefined}
                  onClick={() => selectSection(id)}
                  className={cn('command-sidebar-link', isActive && 'is-active')}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="command-sidebar-label">{label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Command Center Workspace */}
        <main className="command-main min-w-0 space-y-5">
          {syncError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{syncError}</p>}

          <div
            key={activeSection}
            id={`dashboard-panel-${activeSection}`}
            role="tabpanel"
            aria-labelledby={`dashboard-tab-${activeSection}`}
            className="command-section-panel space-y-5"
          >
            {activeSection === 'overview' && (
              <>
                {/* Compact Hero Banner */}
                <Card interaction="spotlight" className="command-hero">
                  <div className="command-hero-glass" aria-hidden="true" />
                  <div className="command-hero-copy">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="blue" className="command-hero-label">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Learning Command Center
                      </Badge>
                      <span className="command-sync">
                        {backendMode === 'checking' || !progressReady ? 'Checking progress…' : backendMode === 'local_browser'
                          ? 'Local demo · Not synced'
                          : firebasePracticeMode ? 'Firestore practice' : 'Firebase verified'}
                      </span>
                    </div>

                    <h1 className="command-title">
                      {displayName ? <>Welcome back, <span>{displayName}</span></> : 'Your learning HQ'}
                    </h1>
                    <p className="command-intro">
                      Build verifiable Agentic AI skills, one mission at a time.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {progressReady && (
                        <ButtonLink to={resumeHref} size="sm" variant="ink">
                          Continue Learning <ArrowRight size={15} aria-hidden="true" />
                        </ButtonLink>
                      )}
                      {user ? (
                        <>
                          {backendMode === 'local_browser' && (
                            <Button variant="ghost" size="sm" onClick={resetLocalProgress}>
                              <RotateCcw size={14} aria-hidden="true" /> Reset Demo Progress
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={logout}><LogOut size={14} aria-hidden="true" /> Sign Out</Button>
                        </>
                      ) : backendMode === 'local_browser' && (
                        <Button variant="secondary" size="sm" onClick={() => signInLocalDemo('Demo Learner')}>
                          <LogIn size={14} aria-hidden="true" /> Start Demo Session
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="command-hero-visuals">
                    <div className="command-robot"><DashboardArt kind="robot" /></div>
                    <div className="command-rank">
                      <CircularXpRing xp={xp} max={COURSE_XP} />
                      <div className="command-rank-caption">
                        <strong>Level {level} &middot; {LEVELS[level - 1].name}</strong>
                        <p className="text-xs">
                          {nextLevel ? `${nextLevel.xp - xp} XP to ${nextLevel.name}` : 'Max level'}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>

                {backendMode === 'firebase_emulator' && !user && <DashboardAccount />}

                {/* Four Equal-Sized Progress Metrics */}
                <div className="command-stats">
                  {stats.map(({ label, value, max, art, tone, detail }) => (
                    <Card key={label} interaction="tilt" reveal className={`command-stat command-${tone}`}>
                      <div className="command-stat-head">
                        <p className="text-xs font-bold text-ink-secondary sm:text-sm">{label}</p>
                        <div className="command-stat-art">
                          <DashboardArt kind={art} />
                        </div>
                      </div>
                      <p className="command-stat-value">
                        <AnimatedCount value={value} /> <span className="text-sm font-semibold text-ink-secondary">/ {max}</span>
                      </p>
                      <p className="text-xs font-medium text-ink-secondary">{detail}</p>
                    </Card>
                  ))}
                </div>

                    {/* Main Focus: Current Mission + Next Objectives */}
                <div className="command-missions grid gap-4">
                  <Card reveal interaction="spotlight" className="command-mission flex h-full flex-col gap-4 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="cyan">Current Mission</Badge>
                        {activeModule && (
                          <span className="rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-0.5 text-xs font-extrabold text-violet-700 dark:text-violet-300">
                            {activeModule.title} · Mission {activeLesson.order}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary">
                        <Clock size={14} aria-hidden="true" /> {activeLesson.estimatedMinutes} mins
                      </span>
                    </div>

                    <div className="command-mission-body">
                      <DashboardArt kind="mission" />
                      <div className="min-w-0">
                        <h2 className="text-xl font-extrabold tracking-tight text-ink-primary sm:text-2xl">{activeLesson.title}</h2>
                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">{activeLesson.summary}</p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-bold text-ink-secondary">{activeStages.length}/{stageCount} stages complete</p>
                      <ol className="command-stages">
                        {LEARNING_STAGES_META.map(stage => (
                          <li key={stage.key} className="command-stage" data-complete={activeStages.includes(stage.key)}>
                            <span className="command-stage-orb" aria-hidden="true">{activeStages.includes(stage.key) ? <Check size={14} /> : null}</span>
                            <span className="sr-only">{activeStages.includes(stage.key) ? 'Complete: ' : 'Pending: '}</span>{stage.label}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
                      <ButtonLink to={resumeHref} size="md" variant="ink" magnetic className="shadow-sm">
                        <Zap size={16} aria-hidden="true" /> Continue Mission
                      </ButtonLink>
                      <ButtonLink to="/workbench" size="sm" variant="secondary"><Cpu size={15} aria-hidden="true" /> AI Workbench</ButtonLink>
                      <Button type="button" size="sm" variant="ghost" onClick={() => selectSection('learning')}>
                        Browse Modules
                      </Button>
                    </div>
                  </Card>

                  <Card reveal interaction="tilt" className="command-boss flex h-full flex-col gap-3.5 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-ink-primary">
                        Next Objectives
                      </h2>
                      <Badge variant={bossCleared ? 'emerald' : bossReady ? 'emerald' : 'amber'} shine={bossReady}>
                        {bossCleared ? 'Cleared' : bossReady ? 'Ready' : 'Preparing'}
                      </Badge>
                    </div>

                    <div className="command-boss-body">
                      <DashboardArt kind="shield" />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-extrabold text-ink-primary sm:text-lg">
                          Module {activeLesson.moduleId.split('-')[1]} Boss Battle
                        </h3>
                        <p className="text-xs font-semibold text-ink-secondary">
                          {moduleCleared}/{moduleLessons.length} missions cleared ({bossPct}%)
                        </p>
                      </div>
                    </div>

                    <div className="command-readiness"><ProgressBar label="Module missions cleared" value={moduleCleared} max={moduleLessons.length} /></div>

                    {focus.length > 0 && (
                      <div className="space-y-1.5 border-t border-line pt-3">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-secondary">Focus Topics</span>
                        <div className="flex flex-wrap gap-1.5">
                          {focus.map(topic => <Badge key={topic} variant="amber" className="max-w-full whitespace-normal">{topic}</Badge>)}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5 border-t border-line pt-3">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-ink-secondary">Recommended Next</span>
                      <ul className="space-y-1">
                        {recommendedActivities.map(item => (
                          <li key={item.label}>
                            <ButtonLink to={item.to} variant="ghost" size="sm" className="h-auto w-full justify-between px-2 py-1.5 text-left text-xs font-semibold">
                              <span className="truncate">{item.label}</span>
                              <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
                            </ButtonLink>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <ButtonLink to={`/learn/${bossLesson.moduleId}/${bossLesson.id}`} variant="secondary" size="sm" className="mt-auto self-start">
                      <Swords size={15} aria-hidden="true" /> Inspect Boss Battle
                    </ButtonLink>
                  </Card>
                </div>

                {/* Compact Learning Journey Summary */}
                <Card reveal className="command-journey-summary p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-extrabold text-ink-primary sm:text-base">Learning Journey</h2>
                        <Badge variant="violet">{activePhase?.title ?? 'Phase 1'}</Badge>
                      </div>
                      <p className="text-xs text-ink-secondary">
                        {completedModuleIds.length}/{COURSE_MODULE_COUNT} modules completed ({coursePct}%) · {xp.toLocaleString()}/{COURSE_XP.toLocaleString()} XP earned
                      </p>
                    </div>
                    <Button type="button" size="sm" variant="secondary" onClick={() => selectSection('learning')}>
                      View Full Roadmap <ArrowRight size={14} aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="mt-3">
                    <ProgressBar label="Overall course completion" value={completedModuleIds.length} max={COURSE_MODULE_COUNT} />
                  </div>

                  <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" aria-label="Course phase milestones">
                    {manifest.phases.map((phase, idx) => {
                      const phaseDone = phase.modules.every(mod => completedModuleIds.includes(mod.id));
                      const phaseUnlocked = phase.modules.some(mod => unlockedModuleIds.includes(mod.id));
                      const doneCount = phase.modules.filter(mod => completedModuleIds.includes(mod.id)).length;
                      return (
                        <li
                          key={phase.id}
                          className={cn(
                            'rounded-xl border px-3 py-2 text-xs transition-colors',
                            phaseDone
                              ? 'border-emerald-500/35 bg-emerald-500/10'
                              : phaseUnlocked
                                ? 'border-violet-500/35 bg-violet-500/10'
                                : 'border-line bg-surface-subtle/60 opacity-75'
                          )}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold text-ink-primary">
                            <span>Phase {idx + 1}</span>
                            <span className="tabular-nums text-[11px] text-ink-secondary">{doneCount}/{phase.modules.length}</span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-ink-secondary">{phase.title.replace(/^Phase \d+:\s*/i, '')}</p>
                        </li>
                      );
                    })}
                  </ol>
                </Card>

                {/* Smart Recommendations & Personal Learning Goal */}
                <div className="grid gap-4 lg:grid-cols-12">
                  <Card className="space-y-3 p-4 sm:p-5 lg:col-span-7">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-extrabold text-ink-primary sm:text-base">Smart Recommendations</h2>
                      <Badge variant="blue">Personalized</Badge>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-line bg-surface-base/75 p-3 space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                          {progress.weakSkillTags.length > 0 ? 'Focus Review' : 'Next Step'}
                        </span>
                        <p className="text-xs font-semibold text-ink-primary">
                          {progress.weakSkillTags.length > 0
                            ? `Reinforce "${progress.weakSkillTags[0]}" in your active module.`
                            : nextStage
                              ? `Finish "${nextStage.label}" in ${activeLesson.title}.`
                              : `Continue to the next mission in ${activeModule?.title ?? 'your course'}.`}
                        </p>
                        <ButtonLink to={resumeHref} size="sm" variant="secondary">Open Mission</ButtonLink>
                      </div>
                      <div className="rounded-xl border border-line bg-surface-base/75 p-3 space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                          Study Habit
                        </span>
                        <p className="text-xs font-semibold text-ink-primary">
                          {progress.notesByLesson[activeLesson.id]?.trim()
                            ? 'You have saved notes for this lesson. Review them before the Boss Battle.'
                            : 'Jot down a key takeaway in your lesson notes to boost retention.'}
                        </p>
                        <Button type="button" size="sm" variant="ghost" onClick={() => selectSection('learning')}>
                          Open Notes Center
                        </Button>
                      </div>
                    </div>
                  </Card>

                  <Card className="flex flex-col justify-between gap-3 p-4 sm:p-5 lg:col-span-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-extrabold text-ink-primary sm:text-base">Personal Learning Goal</h2>
                      <Badge variant="emerald">{progress.streakDays}d Streak</Badge>
                    </div>
                    <p className="text-xs text-ink-secondary">
                      Target: <strong className="text-ink-primary">{progress.weeklyGoalLessons} lessons / week</strong> · Set a realistic pace you can sustain.
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 px-3 py-2">
                      <span className="text-xs font-semibold text-ink-primary">Weekly lesson target</span>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5, 6].map(goal => (
                          <button
                            key={goal}
                            type="button"
                            onClick={() => void setWeeklyGoal(goal)}
                            aria-pressed={progress.weeklyGoalLessons === goal}
                            className={cn(
                              'h-7 w-7 rounded-lg text-xs font-bold transition-colors',
                              progress.weeklyGoalLessons === goal
                                ? 'bg-violet-600 text-white'
                                : 'border border-line bg-surface-card text-ink-secondary hover:text-ink-primary'
                            )}
                          >
                            {goal}
                          </button>
                        ))}
                      </div>
                    </div>
                  </Card>
                </div>
              </>
            )}

            {activeSection === 'learning' && <DashboardMyLearning resumeHref={resumeHref} />}

            {activeSection === 'challenges' && (
              <DashboardChallenges
                progress={progress}
                summary={summary}
                unlockedModuleIds={unlockedModuleIds}
                resumeHref={resumeHref}
              />
            )}

            {activeSection === 'achievements' && (
              <DashboardAchievements
                progress={progress}
                completedModuleIds={completedModuleIds}
                level={level}
                xp={xp}
                displayName={displayName}
                takeCelebration={takeBadgeCelebration}
              />
            )}

            {activeSection === 'activity' && (
              <DashboardActivity
                activityHistory={progress.activityHistory}
                weakSkillTags={progress.weakSkillTags}
                backendMode={backendMode}
                resumeHref={resumeHref}
              />
            )}

            {activeSection === 'analytics' && (
              <DashboardAnalytics
                progress={progress}
                summary={summary}
                completedModuleIds={completedModuleIds}
                setWeeklyGoal={setWeeklyGoal}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
