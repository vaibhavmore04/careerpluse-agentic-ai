import { useMemo, useState } from 'react';
import { CalendarDays, Flame } from 'lucide-react';
import { summarizeActivityDays, type ActivityProgress, type ActivityEvent } from '@content/modules/progressActions';
import { shiftActivityDate } from '@content/modules/activityDate';
import { useActivityDate } from '@/hooks/useActivityDate';
import { Badge, Card, cn } from '@/components/ui/Primitives';

export function StreakCalendar({
  streakDays,
  activityHistory,
  activityDays,
  activityBuckets,
  timeZone = 'UTC',
}: {
  streakDays: number;
  activityHistory: ActivityEvent[];
  activityDays?: ActivityProgress['activityDays'];
  activityBuckets?: ActivityProgress['activityBuckets'];
  timeZone?: string;
}) {
  const today = useActivityDate(timeZone);
  const days = useMemo(() => {
    const counts = summarizeActivityDays(activityHistory, activityDays, activityBuckets, timeZone);
    const list: Array<{ key: string; label: string; count: number; xp: number; isToday: boolean }> = [];
    for (let offset = 27; offset >= 0; offset--) {
      const key = shiftActivityDate(today, -offset);
      const stats = counts[key] ?? { count: 0, xp: 0 };
      list.push({
        key,
        label: new Date(`${key}T00:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        count: stats.count,
        xp: stats.xp,
        isToday: offset === 0,
      });
    }
    return list;
  }, [activityBuckets, activityDays, activityHistory, timeZone, today]);

  const [selectedDay, setSelectedDay] = useState<string>();
  const activeDay = days.find((d) => d.key === selectedDay) ?? days[days.length - 1];
  const activeDaysCount = days.filter((d) => d.count > 0).length;

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-bold text-ink-primary">Learning Streak Calendar</h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-secondary">
            28-day activity log from real recorded missions &amp; labs.
          </p>
        </div>
        <Badge variant={streakDays > 0 ? 'amber' : 'default'} shine={streakDays > 0}>
          <Flame className="h-3.5 w-3.5" />
          {streakDays}d Streak
        </Badge>
      </div>

      <div className="grid grid-cols-7 gap-2" role="grid" aria-label="28-day learning streak calendar">
        {days.map((day) => {
          const intensity =
            day.count >= 4
              ? 'bg-violet-600 border-violet-400 text-white shadow-sm'
              : day.count >= 2
                ? 'bg-violet-500/60 border-violet-400/60 text-white'
                : day.count === 1
                  ? 'bg-cyan-500/35 border-cyan-400/50 text-ink-primary'
                  : 'bg-surface-subtle border-line text-ink-muted';

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDay(day.key)}
              title={`${day.label}: ${day.count} events`}
              aria-label={`${day.label}: ${day.count} recorded activities`}
              aria-pressed={activeDay?.key === day.key}
              className={cn(
                'flex h-9 flex-col items-center justify-center rounded-lg border text-[10px] font-bold transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-violet-500/60',
                intensity,
                day.isToday && 'ring-2 ring-cyan-400/70',
                activeDay?.key === day.key && 'ring-2 ring-violet-500'
              )}
            >
              <span>{day.key.slice(8)}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-subtle px-3 py-2 text-xs">
        <span className="font-semibold text-ink-primary">
          {activeDay?.label}: {activeDay?.count ?? 0} {activeDay?.count === 1 ? 'activity' : 'activities'}
          {activeDay && activeDay.xp > 0 ? ` (+${activeDay.xp} XP)` : ''}
        </span>
        <span className="text-ink-muted">{activeDaysCount}/28 active days</span>
      </div>
    </Card>
  );
}
