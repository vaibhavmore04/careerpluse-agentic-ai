import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Trophy } from 'lucide-react';
import { COURSE_XP } from '@content/modules/courseProgress';
import { ACHIEVEMENTS } from '@/features/profile/LearningProgressUI';
import type { StudentProgress } from '@/services/learningStore';
import { Badge, Card, cn } from '@/components/ui/Primitives';
import { AchievementEmblem } from './AchievementEmblem';
import './achievementGallery.css';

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
  takeCelebration,
  title = 'Animated Achievement Showcase',
}: {
  progress: StudentProgress;
  completedModuleIds: string[];
  takeCelebration?: (id: string) => boolean;
  title?: string;
}) {
  const reducedMotion = useReducedMotion();
  const reveal = !reducedMotion && typeof IntersectionObserver !== 'undefined';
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
    <Card className="achievement-gallery space-y-4 p-4 sm:p-6">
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
              aria-pressed={filter === tab}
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

      <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode={reveal ? 'popLayout' : 'sync'}>
          {items.length === 0 && (
            <motion.p key="empty" initial={reveal ? { opacity: 0 } : false}
              animate={{ opacity: 1 }} exit={reveal ? { opacity: 0 } : undefined}
              transition={{ duration: 0.18 }}
              className="col-span-full rounded-xl border border-line bg-surface-subtle p-4 text-xs text-ink-secondary">
              No badges match this filter yet. Complete missions and Boss Battles to unlock achievements!
            </motion.p>
          )}
          {items.map((badge, idx) => (
              <motion.div
                key={badge.id}
                layout={reveal ? 'position' : false}
                initial={reveal ? { opacity: 0, y: 10, scale: 0.97 } : false}
                whileInView={reveal ? { opacity: 1, y: 0, scale: 1, transition: { duration: 0.24, delay: idx * 0.022 } } : undefined}
                viewport={{ once: true, amount: 0.15 }}
                exit={reveal ? { opacity: 0, scale: 0.97, transition: { duration: 0.14 } } : undefined}
                transition={{ layout: { duration: 0.24 } }}
              >
                <Card
                  interaction="tilt"
                  className={cn(
                    'achievement-card flex h-full flex-col justify-between gap-3 p-3 sm:p-4',
                    badge.unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-line bg-surface-subtle/80'
                  )}
                >
                  <div className="space-y-2">
                    <AchievementEmblem id={badge.id} unlocked={badge.unlocked} takeCelebration={takeCelebration} />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-ink-primary">{badge.title}</h3>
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
                          'h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300',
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
          ))}
        </AnimatePresence>
      </div>
    </Card>
  );
}
