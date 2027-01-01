import { useState, type FormEvent } from 'react';
import { Flame, History, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSE_MODULE_COUNT, COURSE_XP, getCourseProgress, LEVELS } from '@content/modules/courseProgress';
import { getAllModules, getLessonsForModule } from '@/services/contentService';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, LoadingPanel } from '@/components/ui/Primitives';
import { AnimatedCount, ProgressBar } from './LearningProgressUI';
import { CourseCompletion } from './CourseCompletion';
import { CourseCertificateSection } from './CourseCertificateSection';
import { AchievementShowcase } from '@/components/gamification/AchievementShowcase';
import { StreakCalendar } from '@/components/gamification/StreakCalendar';

function ActivityTimeZoneSetting({ timeZone, save }: { timeZone: string; save: (value: string) => Promise<void> }) {
  const [value, setValue] = useState(timeZone);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const zones = Intl.supportedValuesOf?.('timeZone') ?? [];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await save(value);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save your timezone.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 border-t border-line pt-3">
      <label htmlFor="activity-time-zone" className="block text-sm font-bold">Activity timezone</label>
      <div className="flex flex-wrap items-center gap-2">
        <input id="activity-time-zone" list="activity-time-zones" value={value} onChange={(event) => setValue(event.target.value)}
          className="w-full max-w-xs rounded-lg border border-line bg-surface-base px-3 py-2 text-sm" required />
        <datalist id="activity-time-zones">
          {['UTC', ...zones].map((zone) => <option key={zone} value={zone} />)}
        </datalist>
        <Button type="submit" size="sm" variant="secondary" disabled={saving || value.trim() === timeZone}>
          {saving ? 'Saving timezone…' : 'Save timezone'}
        </Button>
      </div>
      <p className="text-xs text-ink-secondary">Daily challenges reset at local midnight in {timeZone}.</p>
      {error && <p role="alert" className="text-xs text-rose-600 dark:text-rose-300">{error}</p>}
    </form>
  );
}

export function ProfilePage() {
  const { user, progress, progressReady, backendMode, syncError, timeZone, setTimeZone, takeBadgeCelebration } = useLearning();
  const { xp, level, completedModuleIds, courseCompleted } = getCourseProgress(progress);
  const current = LEVELS[level - 1];
  const next = LEVELS[level];
  const modules = getAllModules().filter(({ id }) => completedModuleIds.includes(id));

  if (progressReady === false) {
    return <LoadingPanel>Loading learning progress…</LoadingPanel>;
  }

  return (
    <div className="mx-auto max-w-screen-2xl space-y-6 px-4 py-10 sm:px-6">
      {syncError && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{syncError}</p>}
      <Card interaction="spotlight" className="page-intro space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"><UserRound aria-hidden="true" /></span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{user?.displayName ?? 'Guest learner'}</h1>
              <p className="text-sm text-ink-secondary">{backendMode === 'firebase_emulator' && user ? 'Account progress in Firebase' : 'Progress saved in this browser'}</p>
            </div>
          </div>
          <Badge shine variant="blue">{current.name}</Badge>
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap justify-between gap-x-4 text-sm">
            <strong><AnimatedCount value={xp} /> / {COURSE_XP.toLocaleString()} XP</strong>
            <span className="text-ink-secondary">{next ? `${next.xp - xp} XP to ${next.name}` : 'Maximum level reached'}</span>
          </div>
          <ProgressBar value={next ? xp - current.xp : 1} max={next ? next.xp - current.xp : 1} label="Progress to next level" />
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <span><AnimatedCount value={modules.length} /> / {COURSE_MODULE_COUNT} modules complete</span>
          <span className="inline-flex items-center gap-1.5"><Flame className="h-4 w-4 text-amber-500" aria-hidden="true" /><AnimatedCount value={progress.streakDays} /> day streak</span>
        </div>
        <ActivityTimeZoneSetting key={`${user?.uid ?? 'guest'}:${timeZone}`} timeZone={timeZone} save={setTimeZone} />
      </Card>

      {courseCompleted && <CourseCompletion />}

      {!courseCompleted && <CourseCertificateSection />}

      <div className="grid gap-5 md:grid-cols-2">
        <Card interaction="spotlight" reveal className="space-y-4 p-5">
          <h2 className="font-bold">Skill progress</h2>
          <p className="text-xs text-ink-muted">Completed mission stages, coding challenges, and knowledge checks tagged to each skill.</p>
          {Object.entries(progress.skillScores).map(([tag, score]) => (
            <div key={tag} className="space-y-1.5">
              <div className="flex justify-between text-xs capitalize"><span>{tag.replaceAll('-', ' ')}</span><span>{score}%</span></div>
              <ProgressBar value={score} max={100} label={tag.replaceAll('-', ' ')} />
            </div>
          ))}
        </Card>
        <Card interaction="spotlight" reveal className="space-y-4 p-5">
          <h2 className="font-bold">Completed modules</h2>
          {modules.length ? (
            <ul className="space-y-2">
              {modules.map(({ id, title }) => (
                <li key={id}><Link className="block rounded-xl border border-line p-3 text-sm font-semibold hover:border-violet-500" to={`/learn/${id}/${getLessonsForModule(id)[0]?.id}`}>{title} <span className="text-ink-muted">· Replay</span></Link></li>
              ))}
            </ul>
          ) : <p className="text-sm text-ink-secondary">No modules completed yet.</p>}
          <Link className="inline-block text-sm font-semibold underline underline-offset-4" to="/roadmap">View AI Mission Map</Link>
        </Card>
      </div>

      <StreakCalendar streakDays={progress.streakDays} activityHistory={progress.activityHistory}
        activityDays={progress.activityDays} activityBuckets={progress.activityBuckets} timeZone={timeZone} />

      <AchievementShowcase progress={progress} completedModuleIds={completedModuleIds}
        takeCelebration={takeBadgeCelebration} title="Achievements" />

      <Card interaction="spotlight" reveal className="space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-bold"><History aria-hidden="true" className="h-4 w-4 text-violet-500" /> Recent activity</h2>
        {progress.activityHistory.length ? (
          <ul className="divide-y divide-line">
            {progress.activityHistory.map((event) => (
              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div><p>{event.title}</p><time dateTime={event.timestamp} className="text-xs text-ink-muted">{new Date(event.timestamp).toLocaleString('en')}</time></div>
                {event.xpDelta > 0 && <Badge variant="violet">+{event.xpDelta} XP</Badge>}
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-ink-secondary">No activity recorded yet.</p>}
      </Card>
    </div>
  );
}
