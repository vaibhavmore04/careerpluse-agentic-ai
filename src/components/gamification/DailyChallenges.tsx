import { useMemo } from 'react';
import { CheckCircle2, Code2, Compass, HelpCircle, Sparkles, Target } from 'lucide-react';
import { useActivitySummary, type ActivityInputs, type ActivitySummary } from '@/hooks/useActivitySummary';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { Badge, ButtonLink, Card, cn } from '@/components/ui/Primitives';

export function DailyChallenges({
  activityHistory,
  activityDays,
  activityBuckets,
  timeZone = 'UTC',
  unlockedModuleIds,
  completedLessonIds,
  resumeHref,
  summary,
}: ActivityInputs & {
  summary?: ActivitySummary;
  unlockedModuleIds: string[];
  completedLessonIds: string[];
  resumeHref: string;
}) {
  const { today: todayKey, days } = useActivitySummary({ activityHistory, activityDays, activityBuckets, timeZone }, summary);
  const today = days[todayKey];

  const featuredMission = useMemo(() => {
    const candidates = AVAILABLE_LESSONS.filter(
      (l) => unlockedModuleIds.includes(l.moduleId) && !completedLessonIds.includes(l.id)
    );
    const pool = candidates.length > 0
      ? candidates
      : AVAILABLE_LESSONS.filter((l) => unlockedModuleIds.includes(l.moduleId));
    if (pool.length === 0) return AVAILABLE_LESSONS[0];
    const daySeed = Number(todayKey.replaceAll('-', '')) || 1;
    return pool[daySeed % pool.length];
  }, [unlockedModuleIds, completedLessonIds, todayKey]);

  const challenges = [
    {
      id: 'daily-stage',
      title: 'Complete 1 Mission Stage',
      detail: 'Complete any stage in the five-stage Mission Loop.',
      done: today?.stage,
      icon: Compass,
      cta: 'Open Mission',
    },
    {
      id: 'daily-lab',
      title: 'Clear 1 Coding Challenge',
      detail: 'Pass all unit checks in a browser Python lab.',
      done: today?.lab,
      icon: Code2,
      cta: 'Launch Lab',
    },
    {
      id: 'daily-quiz',
      title: 'Ace 1 Knowledge Check',
      detail: 'Score 70%+ on a mission quiz or Boss Battle.',
      done: today?.quiz,
      icon: HelpCircle,
      cta: 'Take Check',
    },
  ];

  const completedCount = challenges.filter((c) => c.done).length;

  return (
    <Card reveal className="command-quests h-full space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-cyan-500" />
            <h2 className="text-base font-bold text-ink-primary">Daily Challenges</h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Resets at midnight in {timeZone} ({todayKey}).
          </p>
        </div>
        <Badge variant={completedCount === challenges.length ? 'emerald' : 'cyan'} shine={completedCount === challenges.length}>
          {completedCount}/{challenges.length} Today
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-1.5" role="progressbar" aria-label="Daily challenges completed"
        aria-valuenow={completedCount} aria-valuemin={0} aria-valuemax={challenges.length}>
        {challenges.map(challenge => (
          <span key={challenge.id} className={cn('h-2 rounded-full', challenge.done ? 'bg-emerald-600' : 'bg-surface-subtle border border-line')} />
        ))}
      </div>

      <div className="divide-y divide-line">
        {challenges.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-1 py-2.5">
              <div className="flex items-start gap-2.5">
                <div
                  data-done={Boolean(item.done)}
                  className={cn(
                    'command-quest-icon mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                    item.done
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                      : 'bg-gradient-to-br from-violet-400 to-indigo-700 text-white border border-violet-300'
                  )}
                >
                  {item.done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-ink-primary">{item.title}</div>
                  <div className="text-[11px] text-ink-secondary">{item.detail}</div>
                </div>
              </div>
              {item.done ? (
                <Badge variant="emerald">Cleared</Badge>
              ) : (
                <ButtonLink to={resumeHref} size="sm" variant="secondary">{item.cta}</ButtonLink>
              )}
            </div>
          );
        })}
      </div>

      {featuredMission && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Featured Mission of the Day
            </div>
            <div className="text-xs font-bold text-ink-primary">{featuredMission.title}</div>
          </div>
          <ButtonLink to={`/learn/${featuredMission.moduleId}/${featuredMission.id}`} size="sm" magnetic>Deploy</ButtonLink>
        </div>
      )}
    </Card>
  );
}
