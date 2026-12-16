import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Code2, Compass, HelpCircle, Sparkles, Target } from 'lucide-react';
import { summarizeActivityDays, type ActivityProgress, type ActivityEvent } from '@content/modules/progressActions';
import { useActivityDate } from '@/hooks/useActivityDate';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

export function DailyChallenges({
  activityHistory,
  activityDays,
  activityBuckets,
  timeZone = 'UTC',
  unlockedModuleIds,
  completedLessonIds,
  resumeHref,
}: {
  activityHistory: ActivityEvent[];
  activityDays?: ActivityProgress['activityDays'];
  activityBuckets?: ActivityProgress['activityBuckets'];
  timeZone?: string;
  unlockedModuleIds: string[];
  completedLessonIds: string[];
  resumeHref: string;
}) {
  const todayKey = useActivityDate(timeZone);
  const days = useMemo(() => summarizeActivityDays(activityHistory, activityDays, activityBuckets, timeZone),
    [activityHistory, activityDays, activityBuckets, timeZone]);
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
      detail: 'Advance through any stage in the 8-Stage Mission Loop.',
      done: today?.stage,
      icon: Compass,
      to: resumeHref,
      cta: 'Open Mission',
    },
    {
      id: 'daily-lab',
      title: 'Clear 1 Coding Challenge',
      detail: 'Pass all unit checks in a browser Python lab.',
      done: today?.lab,
      icon: Code2,
      to: resumeHref,
      cta: 'Launch Lab',
    },
    {
      id: 'daily-quiz',
      title: 'Ace 1 Knowledge Check',
      detail: 'Score 70%+ on a mission quiz or Boss Battle.',
      done: today?.quiz,
      icon: HelpCircle,
      to: resumeHref,
      cta: 'Take Check',
    },
  ];

  const completedCount = challenges.filter((c) => c.done).length;

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-4">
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

      <div className="space-y-2.5">
        {challenges.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors',
                item.done
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-line bg-surface-subtle/70'
              )}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={cn(
                    'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                    item.done
                      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                      : 'bg-surface-card text-violet-500 border border-line'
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
                <Link to={item.to}>
                  <Button size="sm" variant="secondary">
                    {item.cta}
                  </Button>
                </Link>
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
          <Link to={`/learn/${featuredMission.moduleId}/${featuredMission.id}`}>
            <Button size="sm" magnetic>
              Deploy
            </Button>
          </Link>
        </div>
      )}
    </Card>
  );
}
