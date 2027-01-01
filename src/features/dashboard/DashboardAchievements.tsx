import { useMemo, useState } from 'react';
import { Award, Check, Clock, Copy, Share2, ShieldCheck } from 'lucide-react';
import { COURSE_MODULE_COUNT, COURSE_XP, LEVELS } from '@content/modules/courseProgress';
import type { StudentProgress } from '@/services/learningStore';
import { CourseCertificateSection } from '@/features/profile/CourseCertificateSection';
import { ACHIEVEMENTS } from '@/features/profile/LearningProgressUI';
import { AchievementShowcase } from '@/components/gamification/AchievementShowcase';
import { Badge, Button, ButtonLink, Card } from '@/components/ui/Primitives';

export function DashboardAchievements({
  progress,
  completedModuleIds,
  level,
  xp,
  displayName,
  takeCelebration,
}: {
  progress: StudentProgress;
  completedModuleIds: string[];
  level: number;
  xp: number;
  displayName?: string;
  takeCelebration?: (id: string) => boolean;
}) {
  const [copied, setCopied] = useState(false);

  const timelineItems = useMemo(() => {
    const earned = ACHIEVEMENTS
      .filter(badge => progress.earnedBadges.includes(badge.id))
      .map(badge => ({
        id: `badge:${badge.id}`,
        title: badge.title,
        detail: badge.description,
        kind: 'Badge Unlocked',
      }));

    const modules = completedModuleIds.map(modId => ({
      id: `mod:${modId}`,
      title: `Module ${modId.replace('mod-', '')} Boss Battle Cleared`,
      detail: 'Completed all required missions and assessment.',
      kind: 'Module Milestone',
    }));

    return [...earned, ...modules];
  }, [completedModuleIds, progress.earnedBadges]);

  const learnerName = displayName || 'CareerPluse Learner';
  const shareSummary = `${learnerName} — Level ${level} (${LEVELS[level - 1].name}) | ${xp}/${COURSE_XP} XP | ${completedModuleIds.length}/${COURSE_MODULE_COUNT} Modules Completed | ${progress.earnedBadges.length} Badges Earned on CareerPluse AI Academy`;

  async function copyProfileSummary() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareSummary);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-5">
      <CourseCertificateSection />

      {/* Achievement Timeline + Shareable Profile */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="space-y-3 p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <Clock className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              Achievement Timeline
            </h2>
            <Badge variant="violet">{timelineItems.length} milestones</Badge>
          </div>

          {timelineItems.length > 0 ? (
            <ol className="space-y-2.5 border-l-2 border-violet-500/30 pl-4">
              {timelineItems.map(item => (
                <li key={item.id} className="relative rounded-xl border border-line bg-surface-base/75 p-3">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.35rem] top-4 h-2.5 w-2.5 rounded-full border-2 border-violet-600 bg-surface-card"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-ink-primary">{item.title}</span>
                    <Badge variant="blue">{item.kind}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">{item.detail}</p>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
              Complete your first mission loop or Boss Battle to start your achievement timeline.
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
                <Share2 className="h-4 w-4 text-blue-600 dark:text-blue-300" aria-hidden="true" />
                Shareable Profile
              </h2>
              <Badge variant="cyan">Level {level}</Badge>
            </div>
            <p className="text-xs text-ink-secondary">
              Share your verified learning snapshot or open your full profile page.
            </p>
            <div className="rounded-2xl border border-line bg-surface-base/80 p-3.5 space-y-2">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                <span className="text-sm font-extrabold text-ink-primary">{learnerName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-surface-card p-2 border border-line">
                  <strong className="block text-sm font-extrabold text-ink-primary">{xp}</strong>
                  <span className="text-[11px] text-ink-secondary">XP</span>
                </div>
                <div className="rounded-lg bg-surface-card p-2 border border-line">
                  <strong className="block text-sm font-extrabold text-ink-primary">{completedModuleIds.length}/{COURSE_MODULE_COUNT}</strong>
                  <span className="text-[11px] text-ink-secondary">Modules</span>
                </div>
                <div className="rounded-lg bg-surface-card p-2 border border-line">
                  <strong className="block text-sm font-extrabold text-ink-primary">{progress.earnedBadges.length}</strong>
                  <span className="text-[11px] text-ink-secondary">Badges</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="ink" onClick={copyProfileSummary}>
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? 'Copied Summary' : 'Copy Shareable Summary'}
            </Button>
            <ButtonLink to="/profile" size="sm" variant="secondary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Open Full Profile
            </ButtonLink>
          </div>
        </Card>
      </div>

      <AchievementShowcase
        progress={progress}
        completedModuleIds={completedModuleIds}
        takeCelebration={takeCelebration}
      />
    </div>
  );
}
