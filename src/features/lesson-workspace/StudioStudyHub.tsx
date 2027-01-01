import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  History,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { getCompletedStages, getCourseProgress } from '@content/modules/courseProgress';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { getLessonsForModule } from '@/services/contentService';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, ButtonLink, Card, cn } from '@/components/ui/Primitives';
import { ProgressBar } from '@/features/profile/LearningProgressUI';
import { StudioModuleIcon } from './StudioAtlas';

type StudyToolTab = 'notes' | 'diagrams' | 'revision';

export function StudioStudyHub({
  bookmarks,
  recentLessonIds,
  onOpenLesson,
  onToggleBookmark,
}: {
  bookmarks: string[];
  recentLessonIds: string[];
  onOpenLesson: (moduleId: string, lessonId: string) => void;
  onToggleBookmark: (lessonId: string) => void;
}) {
  const { data: { data: manifest } } = useCourseManifest();
  const { progress, previewEnabled } = useLearning();
  const { unlockedModuleIds, completedModuleIds } = getCourseProgress(progress);
  const finished = new Set(progress.completedLessonIds);

  const activeLesson =
    AVAILABLE_LESSONS.find(l => l.id === progress.currentLessonId) ??
    AVAILABLE_LESSONS.find(l => unlockedModuleIds.includes(l.moduleId) && !finished.has(l.id)) ??
    AVAILABLE_LESSONS[0];
  const activeModule = manifest.phases
    .flatMap(p => p.modules)
    .find(m => m.id === activeLesson.moduleId);
  const activeStages = getCompletedStages(progress, activeLesson.id);

  const defaultPhaseId =
    manifest.phases.find(p => p.modules.some(m => m.id === activeLesson.moduleId))?.id ??
    manifest.phases[0].id;
  const [selectedPhaseId, setSelectedPhaseId] = useState(defaultPhaseId);
  const [phaseExpanded, setPhaseExpanded] = useState(true);
  const [materialTab, setMaterialTab] = useState<StudyToolTab>('notes');

  const selectedPhase =
    manifest.phases.find(p => p.id === selectedPhaseId) ?? manifest.phases[0];

  const noteEntries = useMemo(() => {
    return Object.entries(progress.notesByLesson)
      .filter(([, text]) => text.trim().length > 0)
      .map(([lessonId, text]) => ({
        lessonId,
        text,
        lesson: AVAILABLE_LESSONS.find(l => l.id === lessonId),
      }));
  }, [progress.notesByLesson]);

  const diagramLessons = useMemo(() => {
    return AVAILABLE_LESSONS.filter(
      l =>
        unlockedModuleIds.includes(l.moduleId) &&
        (l.stages.learn.some(b => b.type === 'diagram') ||
          l.stages.explore.some(b => b.type === 'diagram'))
    ).slice(0, 4);
  }, [unlockedModuleIds]);

  const revisionLessons = useMemo(() => {
    return AVAILABLE_LESSONS.filter(l => {
      if (!unlockedModuleIds.includes(l.moduleId)) return false;
      const stages = getCompletedStages(progress, l.id);
      return stages.length > 0 && !finished.has(l.id);
    }).slice(0, 4);
  }, [finished, progress, unlockedModuleIds]);

  const recentLessons = useMemo(() => {
    const ids = recentLessonIds.length ? recentLessonIds : [activeLesson.id];
    return ids
      .map(id => AVAILABLE_LESSONS.find(l => l.id === id))
      .filter((l): l is (typeof AVAILABLE_LESSONS)[number] => Boolean(l))
      .slice(0, 4);
  }, [activeLesson.id, recentLessonIds]);

  const bookmarkedLessons = useMemo(
    () => AVAILABLE_LESSONS.filter(l => bookmarks.includes(l.id)).slice(0, 4),
    [bookmarks]
  );

  return (
    <div className="space-y-5">
      {/* 1. Prominent Continue Learning Card */}
      <Card interaction="spotlight" className="studio-continue-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5 min-w-0">
            {activeModule && (
              <div className="shrink-0 pt-0.5">
                <StudioModuleIcon module={activeModule.number} />
              </div>
            )}
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="violet">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Continue Learning
                </Badge>
                {activeModule && (
                  <span className="text-xs font-bold text-ink-secondary">
                    Module {String(activeModule.number).padStart(2, '0')}: {activeModule.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeLesson.estimatedMinutes} min
                </span>
              </div>

              <h2 className="text-xl font-extrabold tracking-tight text-ink-primary sm:text-2xl">
                {activeLesson.title}
              </h2>
              <p className="line-clamp-2 max-w-2xl text-sm text-ink-secondary">
                {activeLesson.summary}
              </p>

              <div className="pt-1 max-w-md space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
                  <span>Current lesson progress</span>
                  <span>
                    {activeStages.length}/{LEARNING_STAGES_META.length} stages
                  </span>
                </div>
                <ProgressBar
                  value={activeStages.length}
                  max={LEARNING_STAGES_META.length}
                  label="Current lesson stages"
                />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Button
              size="lg"
              variant="ink"
              magnetic
              onClick={() => onOpenLesson(activeLesson.moduleId, activeLesson.id)}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Resume Lesson
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. Simple 6-Phase Selector + Expandable Phase Card (5 Modules) */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-ink-primary">Browse by Phase</h2>
            <p className="text-xs text-ink-secondary">
              Select any of the 6 phases to view its 5 modules and study lessons.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select course phase">
            {manifest.phases.map((phase, idx) => {
              const selected = phase.id === selectedPhase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setSelectedPhaseId(phase.id);
                    setPhaseExpanded(true);
                  }}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-bold transition-colors',
                    selected
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'border border-line bg-surface-subtle text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  Phase {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Expandable Phase Card */}
        <div className="rounded-2xl border border-line bg-surface-base/75 overflow-hidden">
          <button
            type="button"
            aria-expanded={phaseExpanded}
            onClick={() => setPhaseExpanded(v => !v)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-surface-subtle/60 transition-colors"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-ink-primary">{selectedPhase.title}</span>
                <Badge variant="blue">
                  {selectedPhase.modules.filter(m => completedModuleIds.includes(m.id)).length}/
                  {selectedPhase.modules.length} modules done
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-ink-secondary">
                {selectedPhase.projectMilestone}
              </p>
            </div>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-ink-muted transition-transform',
                phaseExpanded && 'rotate-180'
              )}
              aria-hidden="true"
            />
          </button>

          {phaseExpanded && (
            <div className="grid gap-2.5 border-t border-line p-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {selectedPhase.modules.map(mod => {
                const modLessons = getLessonsForModule(mod.id);
                const doneCount = modLessons.filter(l => finished.has(l.id)).length;
                const unlocked =
                  unlockedModuleIds.includes(mod.id) ||
                  (previewEnabled && mod.contentReadiness === 'complete');
                const cleared = completedModuleIds.includes(mod.id);
                const firstLesson = modLessons[0];

                return (
                  <div
                    key={mod.id}
                    className={cn(
                      'flex flex-col justify-between gap-2.5 rounded-xl border p-3 transition-colors',
                      cleared
                        ? 'border-emerald-500/35 bg-emerald-500/5'
                        : mod.id === activeLesson.moduleId
                          ? 'border-violet-500/45 bg-violet-500/10'
                          : 'border-line bg-surface-card',
                      !unlocked && 'opacity-70'
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-extrabold text-violet-700 dark:text-amber-300">
                          Module {String(mod.number).padStart(2, '0')}
                        </span>
                        {cleared ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                        ) : !unlocked ? (
                          <Lock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                        ) : null}
                      </div>
                      <h3 className="line-clamp-2 text-xs font-bold text-ink-primary">{mod.title}</h3>
                      <p className="text-[11px] text-ink-secondary">
                        {doneCount}/{modLessons.length} lessons
                      </p>
                    </div>

                    {unlocked && firstLesson ? (
                      <Button
                        type="button"
                        size="sm"
                        variant={mod.id === activeLesson.moduleId ? 'ink' : 'secondary'}
                        onClick={() => onOpenLesson(mod.id, firstLesson.id)}
                        className="w-full"
                      >
                        {cleared ? 'Review' : mod.id === activeLesson.moduleId ? 'Continue' : 'Open'}
                      </Button>
                    ) : (
                      <Badge variant="default" className="w-fit">
                        Locked
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* 3. Study Materials + Recent & Bookmarked */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Study Notes, Diagrams & Revision */}
        <Card className="p-4 sm:p-5 space-y-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-ink-primary">Study Materials</h2>
            <div className="inline-flex rounded-xl border border-line bg-surface-base p-1" role="group" aria-label="Study material tabs">
              {([
                ['notes', `Notes (${noteEntries.length})`, FileText],
                ['diagrams', 'Diagrams & Examples', Layers],
                ['revision', 'Revision', RotateCcw],
              ] as const).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={materialTab === key}
                  onClick={() => setMaterialTab(key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                    materialTab === key
                      ? 'bg-violet-600 text-white'
                      : 'text-ink-secondary hover:text-ink-primary'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {materialTab === 'notes' && (
            noteEntries.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {noteEntries.slice(0, 4).map(({ lessonId, text, lesson }) => (
                  <div key={lessonId} className="rounded-xl border border-line bg-surface-base/75 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-ink-primary">
                        {lesson?.title ?? lessonId}
                      </span>
                      {lesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson.moduleId, lesson.id)}
                          className="text-xs font-bold text-violet-600 dark:text-amber-300 hover:underline"
                        >
                          Open
                        </button>
                      )}
                    </div>
                    <p className="line-clamp-2 text-xs text-ink-secondary">{text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
                No saved study notes yet. Open any lesson and use the Resources &amp; Tutor → Notes panel to save your takeaways.
              </p>
            )
          )}

          {materialTab === 'diagrams' && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {diagramLessons.map(lesson => (
                <div key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink-primary">{lesson.title}</p>
                    <p className="text-[11px] text-ink-secondary">Visual concept guide &amp; diagrams</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => onOpenLesson(lesson.moduleId, lesson.id)}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          )}

          {materialTab === 'revision' && (
            <div className="space-y-2.5">
              {progress.weakSkillTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-ink-secondary">Focus Topics:</span>
                  {progress.weakSkillTags.map(tag => (
                    <Badge key={tag} variant="amber">{tag}</Badge>
                  ))}
                </div>
              )}
              {revisionLessons.length > 0 ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {revisionLessons.map(lesson => (
                    <div key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-ink-primary">{lesson.title}</p>
                        <p className="text-[11px] text-ink-secondary">
                          {getCompletedStages(progress, lesson.id).length}/5 stages complete
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="primary"
                        onClick={() => onOpenLesson(lesson.moduleId, lesson.id)}
                      >
                        Revise
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
                  All started lessons are complete. Open any completed lesson to review its flashcards and summary.
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Recently Opened & Bookmarked Resources */}
        <Card className="p-4 sm:p-5 space-y-4 lg:col-span-5">
          <div className="space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink-primary">
              <History className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
              Recently Opened Lessons
            </h2>
            <ul className="space-y-1.5">
              {recentLessons.map(lesson => (
                <li key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 px-3 py-2">
                  <Link
                    to={`/learn/${lesson.moduleId}/${lesson.id}`}
                    onClick={() => onOpenLesson(lesson.moduleId, lesson.id)}
                    className="min-w-0 flex-1 truncate text-xs font-bold text-ink-primary hover:text-violet-600 dark:hover:text-amber-300"
                  >
                    <BookOpen className="mr-1.5 inline h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    {lesson.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(lesson.id)}
                    aria-label={bookmarks.includes(lesson.id) ? `Remove bookmark for ${lesson.title}` : `Bookmark ${lesson.title}`}
                    className={cn(
                      'rounded-md p-1 transition-colors',
                      bookmarks.includes(lesson.id)
                        ? 'text-violet-600 dark:text-amber-300'
                        : 'text-ink-muted hover:text-ink-primary'
                    )}
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-line pt-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-ink-primary">
              <Bookmark className="h-4 w-4 text-blue-600 dark:text-blue-300" aria-hidden="true" />
              Bookmarked Resources
            </h2>
            {bookmarkedLessons.length > 0 ? (
              <ul className="space-y-1.5">
                {bookmarkedLessons.map(lesson => (
                  <li key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 px-3 py-2">
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-ink-primary">
                      {lesson.title}
                    </span>
                    <ButtonLink to={`/learn/${lesson.moduleId}/${lesson.id}`} size="sm" variant="ghost">
                      Open
                    </ButtonLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-secondary">
                No bookmarks yet. Click the bookmark icon on any lesson to save it here.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
