import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Flame,
  History,
  LogIn,
  LogOut,
  RotateCcw,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import { COURSE_MODULE_COUNT, COURSE_XP, getCourseProgress, LEVELS } from '@content/modules/courseProgress';
import { AVAILABLE_LABS, AVAILABLE_LESSONS, AVAILABLE_QUIZZES } from '@content/modules/available';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useLearning } from '@/services/learningStore';
import { getLessonsForModule } from '@/services/contentService';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { AnimatedCount } from '@/features/profile/LearningProgressUI';
import { InteractiveSkillTree } from '@/components/gamification/InteractiveSkillTree';
import { DailyChallenges } from '@/components/gamification/DailyChallenges';
import { StreakCalendar } from '@/components/gamification/StreakCalendar';
import { AchievementShowcase } from '@/components/gamification/AchievementShowcase';

export function DashboardPage() {
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const availableLessons = AVAILABLE_LESSONS;
  const {
    backendMode,
    user,
    progress,
    signInLocalDemo,
    signInFirebase,
    registerFirebase,
    logout,
    setWeeklyGoal,
    resetLocalProgress,
    syncError,
  } = useLearning();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');

  const { unlockedModuleIds, completedModuleIds } = getCourseProgress(progress);

  const completedLessonCount = availableLessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;
  const availableLessonPct = Math.round((completedLessonCount / availableLessons.length) * 100);

  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weeklyCompletions = progress.activityHistory.filter(
    (event) => event.id.startsWith('lesson-completed:') && new Date(event.timestamp) >= monday
  ).length;

  const activeLesson =
    availableLessons.find((l) => l.id === progress.currentLessonId) ??
    availableLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
    availableLessons[0];
  const activeStages = progress.stageProgressMap[activeLesson.id] ?? [];
  const activeModule = manifest.phases
    .flatMap((phase) => phase.modules)
    .find((mod) => mod.id === activeLesson.moduleId);
  const activeModuleLessons = getLessonsForModule(activeLesson.moduleId);
  const activeModuleCleared = activeModuleLessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;
  const bossLesson = activeModuleLessons[activeModuleLessons.length - 1] ?? activeLesson;
  const resumeHref = `/learn/${activeLesson.moduleId}/${activeLesson.id}`;

  const avgSkillMastery = Math.round(
    Object.values(progress.skillScores).reduce((sum, v) => sum + v, 0) /
      Math.max(1, Object.keys(progress.skillScores).length)
  );

  const handleFirebaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr('');
    try {
      if (authMode === 'login') {
        await signInFirebase(email, password);
      } else {
        await registerFirebase(name || 'CareerPluse Learner', email, password);
      }
    } catch (err) {
      setAuthErr(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const recommendedRevision =
    progress.weakSkillTags.length > 0
      ? progress.weakSkillTags
      : availableLessons
          .filter((l) => unlockedModuleIds.includes(l.moduleId) && !progress.completedLessonIds.includes(l.id))
          .slice(0, 2)
          .map((l) => l.title);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet" shine>AI Command Center</Badge>
            <Badge variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}>
              {backendMode === 'firebase_emulator'
                ? firebasePracticeMode
                  ? 'Firestore Practice Progress'
                  : 'Firebase-Verified Progress'
                : 'Local Demo Storage (Not Synced to Firebase)'}
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-primary">
            {user ? `Welcome, ${user.displayName}` : 'AI Engineering Command Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Real-time mission progress, neural skill mastery, daily challenges, and Boss Battle readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <>
              {backendMode === 'local_browser' && (
                <Button variant="secondary" size="sm" onClick={resetLocalProgress}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Progress
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            backendMode === 'local_browser' && (
              <Button size="sm" onClick={() => signInLocalDemo('Demo Learner')}>
                <LogIn className="h-3.5 w-3.5" />
                Start Demo Session
              </Button>
            )
          )}
        </div>
      </div>

      {syncError && <p role="alert" className="text-red-500">{syncError}</p>}
      {user && authErr && <p role="alert" className="text-red-500">{authErr}</p>}

      {/* Firebase Auth Card when Emulator is active & signed out */}
      {backendMode === 'firebase_emulator' && !user && (
        <Card className="p-6 border-violet-500/40">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <Badge variant="emerald">Firebase Authentication</Badge>
              <h2 className="mt-2 text-lg font-bold text-ink-primary">
                {authMode === 'login'
                  ? 'Sign In to Sync Progress with Firestore'
                  : 'Create Student Account'}
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">
                {firebasePracticeMode
                  ? 'Your practice history is private to your account and syncs across devices. It is not certification evidence.'
                  : 'Cloud Functions grade checkpoints and enforce rate limits.'}
              </p>
            </div>
            <form onSubmit={handleFirebaseSubmit} className="grid gap-2 sm:grid-cols-2 md:w-[460px]">
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary sm:col-span-2"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary"
              />
              <input
                type="password"
                required
                placeholder="Password (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary"
              />
              {authErr && <p role="alert" className="text-xs text-rose-500 sm:col-span-2">{authErr}</p>}
              <div className="flex items-center gap-2 sm:col-span-2">
                <Button type="submit" size="sm">
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </Button>
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-xs font-semibold text-violet-500 hover:underline"
                >
                  {authMode === 'login'
                    ? 'Need an account? Register'
                    : 'Already have an account? Sign In'}
                </button>
              </div>
            </form>
          </div>
        </Card>
      )}

      {/* Top Command Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card interaction="tilt" reveal className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>MISSION PROGRESS</span>
            <Compass className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">
            <AnimatedCount value={completedLessonCount} /> / {availableLessons.length} Missions
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all"
              style={{ width: `${availableLessonPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-secondary">
            {unlockedModuleIds.length}/{COURSE_MODULE_COUNT} Modules Unlocked
          </p>
        </Card>

        <Card interaction="tilt" reveal className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>BOSS BATTLES &amp; XP</span>
            <Swords className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">
            <AnimatedCount value={progress.xpTotal} /> / {COURSE_XP.toLocaleString()} XP
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {completedModuleIds.length}/{COURSE_MODULE_COUNT} Boss Battles Cleared · {LEVELS[progress.level - 1]?.name ?? 'Beginner'}
          </p>
        </Card>

        <Card interaction="tilt" reveal className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>CHALLENGES &amp; SKILL MASTERY</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">
            {progress.passedLabIds.length}/{Object.keys(AVAILABLE_LABS).length} Labs • {avgSkillMastery}% Skill
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {progress.passedQuizIds.filter((id) => AVAILABLE_QUIZZES[id]).length}/{Object.keys(AVAILABLE_QUIZZES).length} Knowledge Checks Passed
          </p>
        </Card>

        <Card interaction="tilt" reveal className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>WEEKLY GOAL &amp; STREAK</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-ink-primary">
              {weeklyCompletions}/{progress.weeklyGoalLessons}
            </span>
            <span className="text-xs text-ink-muted">missions this week</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-secondary">
            <span>Streak: {progress.streakDays}d</span>
            <label className="flex items-center gap-1">
              <span>Goal:</span>
              <select
                aria-label="Weekly lesson goal"
                value={progress.weeklyGoalLessons}
                onChange={(e) => {
                  setAuthErr('');
                  void setWeeklyGoal(Number(e.target.value)).catch((error: Error) => setAuthErr(error.message));
                }}
                className="rounded border border-line bg-surface-base px-1 py-0.5 text-xs text-ink-primary"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Card>
      </div>

      {/* Active Mission + Next Objectives */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card interaction="spotlight" reveal className="p-6 lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="cyan" shine>Active Mission</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                <Clock className="h-3.5 w-3.5" /> {activeLesson.estimatedMinutes} mins
              </span>
            </div>

            <div>
              <div className="text-xs font-semibold text-violet-600 dark:text-violet-300">
                {activeModule?.title} • Mission {activeLesson.order}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-ink-primary">
                {activeLesson.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {activeLesson.summary}
              </p>
            </div>

            {/* Actual 8-stage progress breakdown for active mission */}
            <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-ink-primary">
                <span>8-Stage Mission Loop</span>
                <span className="font-mono text-ink-muted">{activeStages.length} / 8 stages</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                {LEARNING_STAGES_META.map((st) => {
                  const done = activeStages.includes(st.key);
                  return (
                    <div
                      key={st.key}
                      className={cn(
                        'rounded-lg border p-1.5 text-center text-[10px] font-semibold',
                        done
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                          : 'border-line bg-surface-card text-ink-muted'
                      )}
                    >
                      {st.label}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <Link to={resumeHref}>
              <Button magnetic>
                <Zap className="h-4 w-4" />
                {activeStages.length > 0 ? 'Resume Mission' : 'Launch Mission'}
              </Button>
            </Link>
            <Link to="/workbench">
              <Button variant="secondary">
                <Cpu className="h-4 w-4" />
                AI Workbench
              </Button>
            </Link>
            <Link to="/roadmap">
              <Button variant="ghost">Open AI Mission Map</Button>
            </Link>
          </div>
        </Card>

        {/* Next Objectives */}
        <Card interaction="spotlight" reveal className="p-6 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold text-ink-primary">Next Objectives</h2>
              </div>
              <Badge variant="amber">Live Queue</Badge>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                  1. Current Mission Target
                </div>
                <div className="text-xs font-bold text-ink-primary">{activeLesson.title}</div>
                <div className="text-[11px] text-ink-secondary">
                  {8 - activeStages.length} stages remaining in this mission.
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  2. Next Boss Battle
                </div>
                <div className="text-xs font-bold text-ink-primary">
                  Module {activeLesson.moduleId.split('-')[1]} Boss Battle
                </div>
                <div className="text-[11px] text-ink-secondary">
                  {activeModuleCleared}/{activeModuleLessons.length} module missions cleared to break Boss Shield.
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                  3. Focus &amp; Reinforcement
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recommendedRevision.map((topic) => (
                    <Badge key={topic} variant="amber">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link to={`/learn/${bossLesson.moduleId}/${bossLesson.id}`}>
            <Button variant="secondary" className="w-full">
              <Swords className="h-4 w-4" />
              Inspect Module Boss Battle
            </Button>
          </Link>
        </Card>
      </div>

      {/* Interactive AI Skill Tree */}
      <InteractiveSkillTree skillScores={progress.skillScores} resumeHref={resumeHref} />

      {/* Daily Challenges + Learning Streak Calendar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <DailyChallenges
            activityHistory={progress.activityHistory}
            activityDays={progress.activityDays}
            activityBuckets={progress.activityBuckets}
            timeZone={progress.timeZone}
            unlockedModuleIds={unlockedModuleIds}
            completedLessonIds={progress.completedLessonIds}
            resumeHref={resumeHref}
          />
        </div>
        <div className="lg:col-span-6">
          <StreakCalendar
            streakDays={progress.streakDays}
            activityHistory={progress.activityHistory}
            activityDays={progress.activityDays}
            activityBuckets={progress.activityBuckets}
            timeZone={progress.timeZone}
          />
        </div>
      </div>

      {/* Animated Achievement Showcase */}
      <AchievementShowcase
        progress={progress}
        completedModuleIds={completedModuleIds}
      />

      {/* Actual Activity History */}
      <Card interaction="spotlight" reveal className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-cyan-500" />
            <h2 className="text-lg font-bold text-ink-primary">Actual Activity History</h2>
          </div>
          <span className="text-xs text-ink-muted">
            {progress.activityHistory.length} recorded events
          </span>
        </div>

        {progress.activityHistory.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface-subtle p-4 text-xs text-ink-secondary">
            No recorded activity yet. Complete a mission stage, Python coding challenge, or knowledge check
            to record real progress here.
          </div>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
            {progress.activityHistory.slice(0, 12).map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle px-3 py-2.5 text-xs"
              >
                <div>
                  <div className="font-semibold text-ink-primary">{evt.title}</div>
                  <div className="text-[11px] text-ink-muted">
                    {new Date(evt.timestamp).toLocaleString()} •{' '}
                    {evt.verifiedByFirebase ? 'Firebase Verified' : backendMode === 'firebase_emulator' ? 'Synced Practice' : 'Local Demo'}
                  </div>
                </div>
                {evt.xpDelta > 0 && <Badge variant="violet">+{evt.xpDelta} XP</Badge>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
