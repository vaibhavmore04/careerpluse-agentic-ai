import { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { activityDateKey, shiftActivityDate } from '@content/modules/activityDate';
import type { ActivitySummary } from '@/hooks/useActivitySummary';
import { Card } from '@/components/ui/Primitives';
import { AnimatedCount, ProgressBar } from '@/features/profile/LearningProgressUI';
import type { StudentProgress } from '@/services/learningStore';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function WeeklyAnalytics({ summary, progress, setGoal }: {
  summary: ActivitySummary;
  progress: Pick<StudentProgress, 'activityHistory' | 'timeZone' | 'weeklyGoalLessons'>;
  setGoal: (goal: number) => Promise<void>;
}) {
  const [error, setError] = useState('');
  const { today, days } = summary;
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const monday = shiftActivityDate(today, -((weekday + 6) % 7));
  const week = weekdays.map((label, index) => {
    const date = shiftActivityDate(monday, index);
    return { label, date, count: days[date]?.count ?? 0, xp: days[date]?.xp ?? 0 };
  });
  const activityScale = Math.max(1, ...week.filter(day => day.date <= today).map(day => day.count));
  const weeklyXp = week.reduce((sum, day) => day.date <= today ? sum + day.xp : sum, 0);
  // Lesson-completion dates are stored in recent history, not in the daily aggregates.
  const recordedMissions = progress.activityHistory.filter(event => {
    if (!event.id.startsWith('lesson-completed:')) return false;
    const timestamp = new Date(event.timestamp);
    if (!Number.isFinite(timestamp.getTime())) return false;
    const date = activityDateKey(timestamp, progress.timeZone);
    return date >= monday && date <= today;
  }).length;

  return (
    <Card reveal className="command-analytics flex h-full flex-col gap-4 p-4 sm:p-5">
      <div>
        <h2 className="flex items-center gap-2 font-bold"><BarChart3 size={17} aria-hidden="true" /> Weekly learning</h2>
        <p className="mt-0.5 text-xs text-ink-secondary">Activity by day · {progress.timeZone ?? 'UTC'}</p>
      </div>
      <div className="flex items-baseline gap-2">
        <strong className="text-2xl font-extrabold"><AnimatedCount value={weeklyXp} /></strong>
        <span className="text-xs text-ink-secondary">XP earned this week</span>
      </div>
      <ol className="grid grid-cols-7 gap-1.5" aria-label="Recorded learning activities by weekday">
        {week.map(({ label, date, count }) => (
          <li key={date} className="min-w-0 text-center text-xs text-ink-secondary"
            aria-label={date > today ? `${label}: upcoming` : `${label}: ${count} recorded activities`}>
            <div className="command-week-track" aria-hidden="true" data-upcoming={date > today}>
              <span style={{ height: date > today ? 0 : `${count / activityScale * 100}%` }} />
            </div>
            <span aria-hidden="true">{label}</span>
            <span aria-hidden="true" className="block font-semibold tabular-nums">{date > today ? '–' : count}</span>
          </li>
        ))}
      </ol>
      <div className="mt-auto space-y-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
          <span>{recordedMissions}/{progress.weeklyGoalLessons} missions in recent history</span>
          <label className="flex items-center gap-1.5">
            Goal
            <select aria-label="Weekly lesson goal" value={progress.weeklyGoalLessons}
              className="rounded-md border border-line bg-surface-base px-2 py-1 text-ink-primary"
              onChange={event => {
                setError('');
                void setGoal(Number(event.target.value)).catch(err => setError(err instanceof Error ? err.message : 'Could not update goal.'));
              }}>
              {[1, 2, 3, 4, 5, 6].map(goal => <option key={goal}>{goal}</option>)}
            </select>
          </label>
        </div>
        <ProgressBar label="Recorded weekly mission goal" value={Math.min(recordedMissions, progress.weeklyGoalLessons)} max={progress.weeklyGoalLessons} />
        {error && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
    </Card>
  );
}
