import { Layers, Target } from 'lucide-react';
import type { ActivitySummary } from '@/hooks/useActivitySummary';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { getLessonsForModule } from '@/services/contentService';
import type { StudentProgress } from '@/services/learningStore';
import { StreakCalendar } from '@/components/gamification/StreakCalendar';
import { SKILL_TREE_NODES } from '@/components/gamification/InteractiveSkillTree';
import { ProgressBar } from '@/features/profile/LearningProgressUI';
import { Badge, Card } from '@/components/ui/Primitives';
import { WeeklyAnalytics } from './WeeklyAnalytics';

export function DashboardAnalytics({
  progress,
  summary,
  completedModuleIds,
  setWeeklyGoal,
}: {
  progress: StudentProgress;
  summary: ActivitySummary;
  completedModuleIds: string[];
  setWeeklyGoal: (goal: number) => Promise<void>;
}) {
  const { data: { data: manifest } } = useCourseManifest();
  const finished = new Set(progress.completedLessonIds);

  const skillMetrics = SKILL_TREE_NODES.map(node => {
    const score = Math.min(100, Math.max(0, Math.round(progress.skillScores[node.key] ?? 0)));
    const tier = score >= 80 ? 'Verified' : score >= 40 ? 'Builder' : score > 0 ? 'Exploring' : 'Unstarted';
    return { ...node, score, tier };
  });

  const avgSkill = Math.round(
    skillMetrics.reduce((sum, item) => sum + item.score, 0) / Math.max(1, skillMetrics.length)
  );

  const phasePerformance = manifest.phases.map((phase, idx) => {
    const lessons = phase.modules.flatMap(mod => getLessonsForModule(mod.id));
    const lessonsDone = lessons.filter(l => finished.has(l.id)).length;
    const modulesDone = phase.modules.filter(m => completedModuleIds.includes(m.id)).length;
    const pct = lessons.length > 0 ? Math.round((lessonsDone / lessons.length) * 100) : 0;
    return {
      id: phase.id,
      label: `Phase ${idx + 1}`,
      title: phase.title.replace(/^Phase \d+:\s*/i, ''),
      lessonsDone,
      totalLessons: lessons.length,
      modulesDone,
      totalModules: phase.modules.length,
      pct,
    };
  });

  return (
    <div className="space-y-5">
      <div className="command-analytics-grid grid gap-4">
        <StreakCalendar
          activityHistory={progress.activityHistory}
          timeZone={progress.timeZone}
          summary={summary}
          streakDays={progress.streakDays}
        />
        <WeeklyAnalytics
          progress={progress}
          summary={summary}
          setGoal={setWeeklyGoal}
        />
      </div>

      {/* Skill Proficiency Map & Topic-Wise Performance */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
                <Target className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                Skill Proficiency Map
              </h2>
              <p className="text-xs text-ink-secondary">Real-time mastery across all 9 core AI engineering skills.</p>
            </div>
            <Badge variant="violet">{avgSkill}% Avg</Badge>
          </div>

          <div className="space-y-2.5">
            {skillMetrics.map(skill => (
              <div key={skill.key} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink-primary">{skill.label}</span>
                  <span className="text-ink-secondary tabular-nums">
                    {skill.tier} · {skill.score}%
                  </span>
                </div>
                <ProgressBar label={`${skill.label} proficiency`} value={skill.score} max={100} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 p-4 sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
              <Layers className="h-4 w-4 text-blue-600 dark:text-blue-300" aria-hidden="true" />
              Topic-Wise Performance
            </h2>
            <p className="text-xs text-ink-secondary">Lesson &amp; module completion across all 6 curriculum phases.</p>
          </div>

          <div className="space-y-3">
            {phasePerformance.map(phase => (
              <div key={phase.id} className="rounded-xl border border-line bg-surface-base/70 p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-bold text-violet-700 dark:text-violet-300">{phase.label}</span>
                    <span className="mx-1.5 text-ink-muted">·</span>
                    <span className="font-semibold text-ink-primary">{phase.title}</span>
                  </div>
                  <span className="font-bold tabular-nums text-ink-secondary">
                    {phase.lessonsDone}/{phase.totalLessons} lessons ({phase.pct}%)
                  </span>
                </div>
                <ProgressBar label={`${phase.title} completion`} value={phase.lessonsDone} max={Math.max(1, phase.totalLessons)} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
