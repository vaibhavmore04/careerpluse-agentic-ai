import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, History } from 'lucide-react';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import type { StudentProgress, useLearning } from '@/services/learningStore';
import { Badge, ButtonLink, Card, cn } from '@/components/ui/Primitives';

const recordedDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

type ActivityFilter = 'all' | 'lesson' | 'lab' | 'quiz';

export function DashboardActivity({
  activityHistory,
  weakSkillTags,
  backendMode,
  resumeHref,
}: {
  activityHistory: StudentProgress['activityHistory'];
  weakSkillTags: string[];
  backendMode: ReturnType<typeof useLearning>['backendMode'];
  resumeHref: string;
}) {
  const [filter, setFilter] = useState<ActivityFilter>('all');

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return activityHistory;
    return activityHistory.filter(event => {
      if (filter === 'lesson') return event.type === 'stage' || event.type === 'apply' || event.type === 'reflect';
      return event.type === filter;
    });
  }, [activityHistory, filter]);

  const quizMistakes = useMemo(
    () => activityHistory.filter(event => event.type === 'quiz' && event.xpDelta === 0),
    [activityHistory]
  );

  const totalRecentXp = useMemo(
    () => activityHistory.reduce((sum, event) => sum + (event.xpDelta > 0 ? event.xpDelta : 0), 0),
    [activityHistory]
  );

  return (
    <div className="space-y-5">
      {/* Mistake Tracker */}
      <Card className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              Mistake &amp; Weak-Topic Tracker
            </h2>
            <p className="text-xs text-ink-secondary">
              Topics flagged from knowledge checks and retryable quiz attempts.
            </p>
          </div>
          <Badge variant={weakSkillTags.length + quizMistakes.length > 0 ? 'amber' : 'emerald'}>
            {weakSkillTags.length + quizMistakes.length > 0
              ? `${weakSkillTags.length} topics · ${quizMistakes.length} retries`
              : 'All clear'}
          </Badge>
        </div>

        {weakSkillTags.length > 0 || quizMistakes.length > 0 ? (
          <div className="space-y-2.5">
            {weakSkillTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {weakSkillTags.map(tag => (
                  <Badge key={tag} variant="amber">{tag}</Badge>
                ))}
              </div>
            )}
            {quizMistakes.length > 0 && (
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface-base/75 px-3">
                {quizMistakes.slice(0, 5).map(item => (
                  <li key={item.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                    <span className="font-semibold text-ink-primary">{item.title}</span>
                    <ButtonLink to={resumeHref} size="sm" variant="ghost">Review</ButtonLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-3.5 text-xs text-ink-secondary">
            No missed topics recorded. Any weak skill tags from quizzes will be tracked here for targeted review.
          </p>
        )}
      </Card>

      {/* Learning History */}
      <Card className="command-recent space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-ink-primary">
              <History className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              My Activity
            </h2>
            <p className="mt-0.5 text-sm text-ink-secondary">
              {activityHistory.length} recent events · +{totalRecentXp} XP recorded in recent history
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-line bg-surface-base p-1" role="group" aria-label="Filter activity">
            {([
              ['all', 'All'],
              ['lesson', 'Missions'],
              ['lab', 'Labs'],
              ['quiz', 'Quizzes'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                  filter === key
                    ? 'bg-violet-600 text-white'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredEvents.length > 0 ? (
          <ol className="divide-y divide-line rounded-2xl border border-line bg-surface-card px-4" aria-label="Latest recorded activity">
            {filteredEvents.map(event => {
              const date = new Date(event.timestamp);
              return (
                <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink-primary">{event.title}</div>
                    <div className="text-xs text-ink-secondary">
                      {Number.isFinite(date.getTime()) && (
                        <>
                          <time dateTime={event.timestamp}>{recordedDate.format(date)}</time>
                          {' · '}
                        </>
                      )}
                      {event.verifiedByFirebase
                        ? 'Firebase Verified'
                        : backendMode === 'firebase_emulator'
                          ? firebasePracticeMode
                            ? 'Firestore Practice'
                            : 'Synced Practice'
                          : 'Local Demo'}
                    </div>
                  </div>
                  {event.xpDelta > 0 && <Badge variant="violet">+{event.xpDelta} XP</Badge>}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-surface-base/60 p-6 text-center space-y-3">
            <p className="text-sm text-ink-secondary">
              {activityHistory.length === 0
                ? 'No activity yet. Launch a mission to start recording your learning progress.'
                : 'No events match this filter yet.'}
            </p>
            <ButtonLink to={resumeHref} size="sm" variant="ink">
              Continue Learning <ArrowRight size={15} aria-hidden="true" />
            </ButtonLink>
          </div>
        )}
      </Card>
    </div>
  );
}
