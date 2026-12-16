import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Award, Lock, Sparkles, Trophy } from 'lucide-react';
import { COURSE_XP } from '@content/modules/courseProgress';
import { ACHIEVEMENTS } from '@/features/profile/LearningProgressUI';
import type { StudentProgress } from '@/services/learningStore';
import { Badge, Card, cn } from '@/components/ui/Primitives';

const MODULE_BADGE_MAP: Record<string, string> = {
  'phase1-foundations-explorer': 'mod-01',
  'python-for-ai': 'mod-02',
  'prompt-engineer': 'mod-03',
  'llm-mechanics': 'mod-04',
  'multimodal-builder': 'mod-05',
};

function getAchievementProgress(
  id: string,
  progress: StudentProgress,
  completedModuleIds: string[]
): { current: number; target: number } {
  if (id === 'ai-master') return { current: progress.xpTotal, target: COURSE_XP };
  if (id === 'first-lesson-loop') return { current: Math.min(1, progress.completedLessonIds.length), target: 1 };
  if (id === 'pyodide-builder') return { current: Math.min(3, progress.passedLabIds.length), target: 3 };
  const modId = MODULE_BADGE_MAP[id];
  if (modId) return { current: completedModuleIds.includes(modId) ? 1 : 0, target: 1 };
  return { current: progress.earnedBadges.includes(id) ? 1 : 0, target: 1 };
}

export function AchievementShowcase({
  progress,
  completedModuleIds,
  title = 'Animated Achievement Showcase',
}: {
  progress: StudentProgress;
  completedModuleIds: string[];
  title?: string;
}) {
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const items = useMemo(() => {
    return ACHIEVEMENTS.map((badge) => {
      const unlocked = progress.earnedBadges.includes(badge.id);
      const stat = getAchievementProgress(badge.id, progress, completedModuleIds);
      const pct = Math.min(100, Math.round((stat.current / Math.max(1, stat.target)) * 100));
      return { ...badge, unlocked, stat, pct };
    }).filter((item) => {
      if (filter === 'unlocked') return item.unlocked;
      if (filter === 'locked') return !item.unlocked;
      return true;
    });
  }, [progress, completedModuleIds, filter]);

  const unlockedCount = progress.earnedBadges.filter((id) =>
    ACHIEVEMENTS.some((a) => a.id === id)
  ).length;

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink-primary">{title}</h2>
            <p className="text-xs text-ink-secondary">
              {unlockedCount} of {ACHIEVEMENTS.length} badges unlocked
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-line bg-surface-base p-1">
          {(['all', 'unlocked', 'locked'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors',
                filter === tab
                  ? 'bg-violet-600 text-white'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-line bg-surface-subtle p-4 text-xs text-ink-secondary">
          No badges match this filter yet. Complete missions and Boss Battles to unlock achievements!
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((badge, idx) => {
            const Icon = badge.unlocked ? Award : Lock;
            return (
              <motion.div
                key={badge.id}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: reducedMotion ? 0 : idx * 0.03 }}
              >
                <Card
                  interaction="tilt"
                  className={cn(
                    'h-full rounded-xl p-4 flex flex-col justify-between space-y-3',
                    badge.unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-line bg-surface-subtle/80'
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex h-8 w-8 items-center justify-center rounded-lg',
                          badge.unlocked
                            ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                            : 'bg-surface-card text-ink-muted border border-line'
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <Badge shine={badge.unlocked} variant={badge.unlocked ? 'emerald' : 'default'}>
                        {badge.unlocked ? (
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="h-3 w-3" /> Earned
                          </span>
                        ) : (
                          'Locked'
                        )}
                      </Badge>
                    </div>
                    <div className="text-sm font-bold text-ink-primary">{badge.title}</div>
                    <p className="text-xs leading-relaxed text-ink-secondary">{badge.description}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted">
                      <span>Progress</span>
                      <span className="font-mono">{badge.stat.current}/{badge.stat.target}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-base">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          badge.unlocked
                            ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                            : 'bg-violet-600/70'
                        )}
                        style={{ width: `${badge.pct}%` }}
                      />
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
