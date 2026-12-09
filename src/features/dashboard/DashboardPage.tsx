import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Flame,
  FolderGit2,
  History,
  LogIn,
  LogOut,
  RotateCcw,
  Target,
  Trophy,
} from 'lucide-react';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { useCourseManifest, useModuleLessons } from '@/hooks/useCurriculumData';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

const SKILL_TREE_NODES: Array<{
  key: string;
  label: string;
  branch: string;
  dependsOn?: string;
}> = [
  { key: 'ai-foundations', label: 'AI & ML Foundations', branch: 'Foundations' },
  { key: 'ml-mental-models', label: 'ML Mental Models', branch: 'Foundations', dependsOn: 'ai-foundations' },
  { key: 'generative-ai', label: 'Generative AI', branch: 'GenAI Core', dependsOn: 'ai-foundations' },
  { key: 'llm-basics', label: 'LLM Mechanics', branch: 'GenAI Core', dependsOn: 'generative-ai' },
  { key: 'tokenization', label: 'Tokens & Context', branch: 'GenAI Core', dependsOn: 'llm-basics' },
  { key: 'multimodal-ai', label: 'Multimodal Systems', branch: 'GenAI Core', dependsOn: 'generative-ai' },
  { key: 'agent-loops', label: 'ReAct Agent Loops', branch: 'Agentic Systems', dependsOn: 'llm-basics' },
  { key: 'tool-use', label: 'Tool Calling & Guards', branch: 'Agentic Systems', dependsOn: 'agent-loops' },
  { key: 'ai-architecture', label: 'AI Pattern Design', branch: 'Agentic Systems', dependsOn: 'tool-use' },
];

export function DashboardPage() {
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const { data: mod1LessonsRes } = useModuleLessons('mod-01');
  const { data: mod2LessonsRes } = useModuleLessons('mod-02');
  const availableLessons = [...mod1LessonsRes.data, ...mod2LessonsRes.data];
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
  } = useLearning();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');

  const completedLessonCount = availableLessons.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;
  const availableLessonPct = Math.round((completedLessonCount / availableLessons.length) * 100);
  const availableModuleCount = manifest.phases.flatMap((phase) => phase.modules)
    .filter((module) => module.contentReadiness === 'complete').length;
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  const weeklyCompletions = progress.activityHistory.filter(
    (event) => event.type === 'stage' && event.xpDelta >= 100 && new Date(event.timestamp) >= monday
  ).length;

  const activeLesson =
    availableLessons.find((l) => l.id === progress.currentLessonId) ??
    availableLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
    availableLessons[0];
  const activeStages = progress.stageProgressMap[activeLesson.id] ?? [];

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
          .filter((l) => !progress.completedLessonIds.includes(l.id))
          .slice(0, 2)
          .map((l) => l.title);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet">Student Learning Dashboard</Badge>
            <Badge variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}>
              {backendMode === 'firebase_emulator'
                ? (firebasePracticeMode ? 'Firestore Practice Progress' : 'Firebase-Verified Progress')
                : 'Local Demo Storage (Not Synced to Firebase)'}
            </Badge>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-primary">
            {user ? `Welcome, ${user.displayName}` : 'AI Engineering Dashboard'}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Only actual recorded learning activity, completed labs, and quiz scores appear here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <>
              {backendMode === 'local_browser' && <Button variant="secondary" size="sm" onClick={resetLocalProgress}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Progress
              </Button>}
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </Button>
            </>
          ) : (
            backendMode === 'local_browser' && <Button size="sm" onClick={() => signInLocalDemo('Demo Learner')}>
              <LogIn className="h-3.5 w-3.5" />
              Start Demo Session
            </Button>
          )}
        </div>
      </div>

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
              {authErr && <p className="text-xs text-rose-500 sm:col-span-2">{authErr}</p>}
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

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>MODULE AVAILABILITY</span>
            <Compass className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">{availableModuleCount} / {manifest.targets.totalModules}</div>
          <p className="mt-1 text-xs text-ink-secondary">
            Modules available now
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>AVAILABLE LESSONS · MODULES 01–02</span>
            <BookOpen className="h-4 w-4 text-blue-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">
            {completedLessonCount} / {availableLessons.length} Lessons
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full bg-violet-600 transition-all"
              style={{ width: `${availableLessonPct}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>PRACTICE LABS & QUIZZES</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-ink-primary">
            {progress.passedLabIds.length}/6 Labs • {progress.passedQuizIds.length}/6 Quizzes
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            XP Earned: {progress.xpTotal} XP (Lvl {progress.level})
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>WEEKLY GOAL & STREAK</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-ink-primary">
              {weeklyCompletions}/{progress.weeklyGoalLessons}
            </span>
            <span className="text-xs text-ink-muted">lessons this week</span>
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

      {/* Continue Learning + Skill Tree */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="cyan">Continue Learning</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                <Clock className="h-3.5 w-3.5" /> {activeLesson.estimatedMinutes} mins
              </span>
            </div>

            <div>
              <div className="text-xs font-semibold text-violet-600 dark:text-violet-300">
                {manifest.phases[0].modules.find((mod) => mod.id === activeLesson.moduleId)?.title} • Lesson {activeLesson.order}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-ink-primary">
                {activeLesson.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {activeLesson.summary}
              </p>
            </div>

            {/* Actual 8-stage progress breakdown for active lesson */}
            <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-ink-primary">
                <span>8-Stage Loop Progress</span>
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
            <Link to={`/learn/${activeLesson.moduleId}/${activeLesson.id}`}>
              <Button>
                {activeStages.length > 0 ? 'Resume Lesson' : 'Start Lesson'}
              </Button>
            </Link>
            <Link to="/workbench">
              <Button variant="secondary">
                <Cpu className="h-4 w-4" />
                AI Workbench
              </Button>
            </Link>
            <Link to="/roadmap">
              <Button variant="ghost">Explore 30 Modules</Button>
            </Link>
          </div>
        </Card>

        {/* Connected Skill Tree */}
        <Card className="p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-ink-primary">Connected Skill Tree</h2>
              <p className="text-xs text-ink-secondary">
                Earned by recording stages, labs, and quizzes.
              </p>
            </div>
            <Trophy className="h-5 w-5 text-amber-500" />
          </div>

          <div className="space-y-2.5">
            {SKILL_TREE_NODES.map((node) => {
              const score = progress.skillScores[node.key] ?? 0;
              const tier =
                score >= 80
                  ? 'Verified'
                  : score >= 40
                    ? 'Builder'
                    : score > 0
                      ? 'Explorer'
                      : 'Not Started';
              return (
                <div
                  key={node.key}
                  className={cn(
                    'rounded-xl border p-3 transition-colors',
                    node.dependsOn ? 'ml-4 border-l-2 border-l-violet-500/50' : '',
                    score > 0 ? 'border-line-strong bg-surface-subtle/60' : 'border-line bg-surface-base'
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink-primary">
                      {node.label}{' '}
                      <span className="font-normal text-ink-muted">({node.branch})</span>
                    </span>
                    <Badge variant={score >= 80 ? 'emerald' : score > 0 ? 'violet' : 'default'}>
                      {tier} • {score}%
                    </Badge>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Activity History + Recommended Revision + Project Portfolio + Badges */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Actual Learning Activity History */}
        <Card className="p-6 lg:col-span-6 space-y-4">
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
              No recorded activity yet. Complete a lesson stage, Python lab, or quiz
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

        {/* Revision + Project Portfolio + Upcoming Milestones */}
        <div className="space-y-6 lg:col-span-6">
          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" />
              <h2 className="text-base font-bold text-ink-primary">
                Recommended Revision & Upcoming Milestones
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {recommendedRevision.map((topic) => (
                <Badge key={topic} variant="amber">
                  {topic}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-ink-secondary">
              Next Milestone: Finish all 6 Module 01 lessons to unlock the{' '}
              <strong className="text-ink-primary">Module 01 Foundations Master</strong> badge.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-5 w-5 text-emerald-500" />
                <h2 className="text-base font-bold text-ink-primary">Project Portfolio Progress</h2>
              </div>
              <Badge variant="default">0 / 10+ Coming Soon</Badge>
            </div>
            <p className="text-xs text-ink-secondary">
              Industry projects unlock starting in Phase 2 (Modules 06–10). Complete Module 01
              Apply scenarios in Stage 7 to build architectural habits early.
            </p>
          </Card>
        </div>
      </div>

      {/* Badges */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-violet-500" />
          <h2 className="text-lg font-bold text-ink-primary">Earned Achievement Badges</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              id: 'first-lesson-loop',
              title: 'AI Loop Pioneer',
              desc: 'Complete all 8 stages of any published lesson.',
            },
            {
              id: 'phase1-foundations-explorer',
              title: 'Module 01 Foundations Master',
              desc: 'Complete all 6 lessons in Module 01.',
            },
            {
              id: 'pyodide-builder',
              title: 'Browser Python Builder',
              desc: 'Pass at least 3 guided Python labs.',
            },
          ].map((badge) => {
            const unlocked = progress.earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={cn(
                  'rounded-xl border p-4',
                  unlocked
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-line bg-surface-subtle opacity-80'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink-primary">{badge.title}</span>
                  <Badge variant={unlocked ? 'emerald' : 'default'}>
                    {unlocked ? 'Earned' : 'Locked'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink-secondary">{badge.desc}</p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
