import { ArrowRight, CheckCircle2, Lock, Shield, Swords, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { activityXP, canTakeFinal, COURSE_MODULE_COUNT, getCourseProgress } from '@content/modules/courseProgress';
import { FINAL_QUIZZES } from '@content/modules/finalAssessments';
import { getLessonsForModule } from '@/services/contentService';
import { useLearning } from '@/services/learningStore';
import { Badge, Card, cn } from '@/components/ui/Primitives';
import { QuizRunner } from '@/features/assessments/QuizRunner';
import { CourseCompletion } from '@/features/profile/CourseCompletion';

export function ModuleAssessment({ moduleId, lessonId }: { moduleId: string; lessonId: string }) {
  const { progress, previewEnabled } = useLearning();
  const final = FINAL_QUIZZES[`final-${moduleId}`];
  if (!final || final.lessonId !== lessonId) return null;
  const lessons = getLessonsForModule(moduleId);
  const remaining = lessons.filter(({ id }) => !progress.completedLessonIds.includes(id));
  const clearedCount = lessons.length - remaining.length;
  const readinessPct = lessons.length > 0 ? Math.round((clearedCount / lessons.length) * 100) : 100;
  const ready = previewEnabled || canTakeFinal(moduleId, progress);
  const passed = ready && progress.passedQuizIds.includes(final.id);
  const moduleNumber = Number(moduleId.split('-')[1]);
  const lastModule = moduleNumber === COURSE_MODULE_COUNT;
  const courseCompleted = lastModule && !previewEnabled && passed && getCourseProgress(progress).courseCompleted;
  const nextNumber = String(moduleNumber + 1).padStart(2, '0');
  const next = getLessonsForModule(`mod-${nextNumber}`)[0];

  return (
    <section id="module-boss" aria-label="Module final assessment" className="space-y-3">
      <Card
        interaction="spotlight"
        reveal
        className={cn(
          'space-y-4 p-5',
          passed
            ? 'border-emerald-500/40 bg-emerald-500/5'
            : ready
              ? 'border-amber-500/40 bg-amber-500/5'
              : 'border-line'
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl',
                passed
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                  : ready
                    ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                    : 'bg-surface-subtle text-ink-muted'
              )}
            >
              {passed ? (
                <Trophy className="h-4 w-4" />
              ) : ready ? (
                <Swords className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
            </span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                Module {String(moduleNumber).padStart(2, '0')} Final Boss Battle
              </div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
                {passed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : !ready ? (
                  <Shield className="h-4 w-4 text-ink-muted" />
                ) : null}
                Module {String(moduleNumber).padStart(2, '0')} Boss Battle
              </h2>
            </div>
          </div>
          <Badge shine={passed || ready} variant={passed ? 'emerald' : ready ? 'amber' : 'violet'}>
            {previewEnabled
              ? passed
                ? 'Preview Boss Defeated'
                : 'Preview Boss Battle'
              : passed
                ? 'Boss Defeated · Module Cleared'
                : `${activityXP(final.id)} XP Boss Reward`}
          </Badge>
        </div>

        {/* Boss Shield / Prerequisite Readiness */}
        <div className="space-y-1.5 rounded-xl border border-line bg-surface-subtle p-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-ink-secondary">Boss Shield Readiness</span>
            <span className="font-mono text-ink-primary">
              {clearedCount}/{lessons.length} Missions Cleared ({readinessPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-card">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                passed
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                  : 'bg-gradient-to-r from-amber-500 to-violet-500'
              )}
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>

        {!ready && (
          <>
            <p className="text-sm text-ink-secondary">
              Break the Boss Shield by completing all five stages in every mission, including the scenario task, Python lab, and knowledge check. Score 70%+ to defeat the Boss and unlock the next module.
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
              {remaining.map((lesson) => (
                <li key={lesson.id}>
                  <Link className="font-semibold text-violet-600 underline underline-offset-4 dark:text-violet-300" to={`/learn/${moduleId}/${lesson.id}`}>
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        {passed && (
          <div className="studio-victory space-y-3" role="status">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><Trophy size={20} aria-hidden="true" /> Module cleared</h3>
            <p>{previewEnabled ? 'Preview complete. No XP or progress saved.' : `Boss reward earned: +${activityXP(final.id)} XP`}</p>
            <div className="flex flex-wrap gap-1.5" aria-label="Skills practiced in the module">
              {[...new Set(lessons.flatMap(lesson => lesson.skillTags))].map(skill => (
                <Badge key={skill} variant="emerald">{skill.replaceAll('-', ' ')}</Badge>
              ))}
            </div>
            {!courseCompleted && <Link
              to={next ? `/learn/${next.moduleId}/${next.id}` : '/roadmap'}
              className="inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4"
            >
              {next ? previewEnabled ? 'Preview Next Module' : 'Start Next Module' : 'Return to AI Mission Map'} <ArrowRight size={16} />
            </Link>}
          </div>
        )}
      </Card>
      {lastModule && !previewEnabled && (
        <div aria-live="polite">
          {courseCompleted && <CourseCompletion showProfileLink />}
        </div>
      )}
      {ready && <QuizRunner key={final.id} quizId={final.id} lessonId={lessonId} />}
    </section>
  );
}
