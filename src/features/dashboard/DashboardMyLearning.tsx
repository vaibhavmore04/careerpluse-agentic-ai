import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Lock,
  Play,
  RotateCcw,
  Save,
  Search,
} from 'lucide-react';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { COURSE_MODULE_COUNT, getCompletedStages, getCourseProgress, moduleBudget } from '@content/modules/courseProgress';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { getLessonsForModule } from '@/services/contentService';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, ButtonLink, Card, cn } from '@/components/ui/Primitives';
import { ProgressBar } from '@/features/profile/LearningProgressUI';
import { InteractiveSkillTree } from '@/components/gamification/InteractiveSkillTree';

type RevisionTab = 'notes' | 'bookmarks' | 'revision';

export function DashboardMyLearning({ resumeHref }: { resumeHref: string }) {
  const { data: { data: manifest } } = useCourseManifest();
  const { user, progress, enrollCourse, previewEnabled, setPreviewEnabled, saveLessonNote } = useLearning();
  const { unlockedModuleIds, completedModuleIds } = getCourseProgress(progress);

  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [expandedModuleId, setExpandedModuleId] = useState<string>(progress.currentModuleId || 'mod-01');
  const [revisionTab, setRevisionTab] = useState<RevisionTab>('notes');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const bookmarkKey = `cp_bookmarks_${user?.uid ?? 'guest'}`;
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(bookmarkKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(bookmarkKey);
      setBookmarkedIds(raw ? JSON.parse(raw) : []);
    } catch {
      setBookmarkedIds([]);
    }
  }, [bookmarkKey]);

  const toggleBookmark = (lessonId: string) => {
    setBookmarkedIds(prev => {
      const next = prev.includes(lessonId)
        ? prev.filter(id => id !== lessonId)
        : [...prev, lessonId];
      try {
        localStorage.setItem(bookmarkKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const noteEntries = useMemo(() => {
    return Object.entries(progress.notesByLesson)
      .filter(([, text]) => text.trim().length > 0)
      .map(([lessonId, text]) => ({
        lessonId,
        text,
        lesson: AVAILABLE_LESSONS.find(l => l.id === lessonId),
      }));
  }, [progress.notesByLesson]);

  const bookmarkedLessons = useMemo(
    () => AVAILABLE_LESSONS.filter(lesson => bookmarkedIds.includes(lesson.id)),
    [bookmarkedIds]
  );

  const revisionQueue = useMemo(() => {
    const startedIncomplete = AVAILABLE_LESSONS.filter(lesson => {
      if (!unlockedModuleIds.includes(lesson.moduleId)) return false;
      const stages = getCompletedStages(progress, lesson.id);
      return stages.length > 0 && !progress.completedLessonIds.includes(lesson.id);
    });
    return startedIncomplete.slice(0, 4);
  }, [progress, unlockedModuleIds]);

  const canOpen = (mod: { id: string; contentReadiness: string }) =>
    mod.contentReadiness === 'complete' && (previewEnabled || unlockedModuleIds.includes(mod.id));

  const filteredPhases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.phases
      .filter(phase => selectedPhaseId === 'all' || phase.id === selectedPhaseId)
      .map(phase => ({
        ...phase,
        modules: phase.modules.filter(
          mod =>
            !q ||
            mod.title.toLowerCase().includes(q) ||
            mod.summary.toLowerCase().includes(q) ||
            mod.topics.some(topic => topic.toLowerCase().includes(q))
        ),
      }))
      .filter(phase => phase.modules.length > 0);
  }, [manifest.phases, query, selectedPhaseId]);

  const finished = new Set(progress.completedLessonIds);

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                30-Module Curriculum
              </Badge>
              <Badge variant="blue">{unlockedModuleIds.length}/{COURSE_MODULE_COUNT} Unlocked</Badge>
              <Badge variant="emerald">{completedModuleIds.length}/{COURSE_MODULE_COUNT} Completed</Badge>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-ink-primary">
              My Learning Roadmap
            </h2>
            <p className="text-sm text-ink-secondary">
              Explore all 6 phases, 30 modules, and interactive lessons in order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {import.meta.env.DEV && (
              <Button
                size="sm"
                variant={previewEnabled ? 'primary' : 'secondary'}
                aria-pressed={previewEnabled}
                onClick={() => setPreviewEnabled(!previewEnabled)}
              >
                {previewEnabled ? 'Preview: On' : 'Preview Mode'}
              </Button>
            )}
            <ButtonLink to={resumeHref} size="sm" variant="ink">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Continue Learning
            </ButtonLink>
            <ButtonLink to="/roadmap" size="sm" variant="secondary">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Full Mission Map
            </ButtonLink>
          </div>
        </div>

        {/* Phase Filter Pills + Search + Mode Switcher */}
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by phase">
            <button
              type="button"
              onClick={() => setSelectedPhaseId('all')}
              aria-pressed={selectedPhaseId === 'all'}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                selectedPhaseId === 'all'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'border border-line bg-surface-subtle text-ink-secondary hover:text-ink-primary'
              )}
            >
              All Phases
            </button>
            {manifest.phases.map((phase, idx) => (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                aria-pressed={selectedPhaseId === phase.id}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  selectedPhaseId === phase.id
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'border border-line bg-surface-subtle text-ink-secondary hover:text-ink-primary'
                )}
              >
                Phase {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search modules or topics..."
                aria-label="Search modules or topics"
                className="w-full rounded-xl border border-line bg-surface-base py-1.5 pl-8 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center rounded-full border border-line bg-surface-subtle p-0.5">
              <button
                type="button"
                disabled={previewEnabled}
                onClick={() => enrollCourse('guided')}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
                  progress.progressionMode === 'guided'
                    ? 'bg-blue-600 text-white'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                Guided
              </button>
              <button
                type="button"
                disabled={previewEnabled}
                onClick={() => enrollCourse('fast_track')}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
                  progress.progressionMode === 'fast_track'
                    ? 'bg-violet-600 text-white'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                Fast-Track
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Phases & Modules List */}
      {filteredPhases.length === 0 ? (
        <Card className="p-6 text-center text-sm text-ink-secondary">
          No modules match &ldquo;{query}&rdquo;. Try clearing your search filter.
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPhases.map(phase => (
            <Card key={phase.id} className="space-y-3 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                    {phase.title}
                  </span>
                  <p className="text-xs text-ink-secondary">{phase.projectMilestone}</p>
                </div>
                <Badge variant="default">
                  {phase.modules.filter(m => completedModuleIds.includes(m.id)).length}/{phase.modules.length} modules done
                </Badge>
              </div>

              <div className="space-y-2.5">
                {phase.modules.map(mod => {
                  const unlocked = canOpen(mod);
                  const completed = completedModuleIds.includes(mod.id);
                  const isCurrent = progress.currentModuleId === mod.id;
                  const lessons = getLessonsForModule(mod.id);
                  const lessonsDone = lessons.filter(l => finished.has(l.id)).length;
                  const expanded = expandedModuleId === mod.id;
                  const budgetXp = moduleBudget(mod.number);

                  return (
                    <div
                      key={mod.id}
                      className={cn(
                        'rounded-2xl border transition-colors',
                        isCurrent
                          ? 'border-violet-500/50 bg-violet-500/5'
                          : 'border-line bg-surface-base/70'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedModuleId(expanded ? '' : mod.id)}
                        aria-expanded={expanded}
                        className="flex w-full flex-wrap items-center justify-between gap-3 p-3.5 text-left"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold',
                              completed
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : unlocked
                                  ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                                  : 'bg-surface-subtle text-ink-muted'
                            )}
                          >
                            {completed ? (
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            ) : unlocked ? (
                              mod.number
                            ) : (
                              <Lock className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-ink-primary">{mod.title}</span>
                              {isCurrent && <Badge variant="cyan">Current</Badge>}
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">{mod.summary}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="hidden text-right text-xs text-ink-secondary sm:block">
                            <span className="font-semibold text-ink-primary">{lessonsDone}/{lessons.length}</span> lessons · {budgetXp} XP
                          </div>
                          {expanded ? (
                            <ChevronDown className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                          )}
                        </div>
                      </button>

                      {expanded && (
                        <div className="border-t border-line px-3.5 pb-3.5 pt-3 space-y-3">
                          {lessons.length > 0 && (
                            <ProgressBar
                              label={`${mod.title} lessons completed`}
                              value={lessonsDone}
                              max={lessons.length}
                            />
                          )}

                          <div className="divide-y divide-line rounded-xl border border-line bg-surface-card">
                            {lessons.map(lesson => {
                              const lessonDone = finished.has(lesson.id);
                              const stages = getCompletedStages(progress, lesson.id);
                              const lessonHref = `/learn/${mod.id}/${lesson.id}`;
                              return (
                                <div
                                  key={lesson.id}
                                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-ink-primary">
                                        {lesson.order}. {lesson.title}
                                      </span>
                                      {lessonDone && <Badge variant="emerald">Done</Badge>}
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-ink-secondary">
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="h-3 w-3" aria-hidden="true" />
                                        {lesson.estimatedMinutes} min
                                      </span>
                                      <span>· {stages.length}/5 stages</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => toggleBookmark(lesson.id)}
                                      aria-label={bookmarkedIds.includes(lesson.id) ? `Remove bookmark for ${lesson.title}` : `Bookmark ${lesson.title}`}
                                      aria-pressed={bookmarkedIds.includes(lesson.id)}
                                      className={cn(
                                        'rounded-lg border p-1.5 transition-colors',
                                        bookmarkedIds.includes(lesson.id)
                                          ? 'border-violet-500/40 bg-violet-500/15 text-violet-600 dark:text-violet-300'
                                          : 'border-line bg-surface-subtle text-ink-muted hover:text-ink-primary'
                                      )}
                                    >
                                      <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                    {unlocked ? (
                                      <ButtonLink to={lessonHref} size="sm" variant={lessonDone ? 'secondary' : 'primary'}>
                                        {lessonDone ? 'Review' : stages.length > 0 ? 'Continue' : 'Start'}
                                      </ButtonLink>
                                    ) : (
                                      <Badge variant="default">
                                        <Lock className="h-3 w-3" aria-hidden="true" />
                                        Locked
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Notes, Bookmarks & Revision Center */}
      <Card className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink-primary">Notes, Bookmarks &amp; Revision Center</h2>
            <p className="text-xs text-ink-secondary">
              Review your saved lesson notes, bookmarked missions, and topics queued for revision.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-line bg-surface-base p-1" role="group" aria-label="Revision center tabs">
            {([
              ['notes', `Notes (${noteEntries.length})`, FileText],
              ['bookmarks', `Bookmarks (${bookmarkedLessons.length})`, Bookmark],
              ['revision', `Revision (${revisionQueue.length + progress.weakSkillTags.length})`, RotateCcw],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                aria-pressed={revisionTab === key}
                onClick={() => setRevisionTab(key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                  revisionTab === key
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

        {revisionTab === 'notes' && (
          noteEntries.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {noteEntries.map(({ lessonId, text, lesson }) => {
                const isEditing = editingNoteId === lessonId;
                return (
                  <div key={lessonId} className="rounded-2xl border border-line bg-surface-base/75 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-ink-primary">
                        {lesson ? lesson.title : lessonId}
                      </span>
                      {lesson && (
                        <ButtonLink to={`/learn/${lesson.moduleId}/${lesson.id}`} size="sm" variant="ghost">
                          Open
                        </ButtonLink>
                      )}
                    </div>
                    {isEditing ? (
                      <div className="space-y-2">
                        <textarea
                          value={noteDraft}
                          onChange={e => setNoteDraft(e.target.value)}
                          rows={3}
                          aria-label={`Edit note for ${lesson?.title ?? lessonId}`}
                          className="w-full rounded-xl border border-line bg-surface-card p-2.5 text-xs text-ink-primary"
                        />
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={savingNote}
                            onClick={async () => {
                              setSavingNote(true);
                              try {
                                await saveLessonNote(lessonId, noteDraft);
                                setEditingNoteId(null);
                              } finally {
                                setSavingNote(false);
                              }
                            }}
                          >
                            <Save className="h-3.5 w-3.5" aria-hidden="true" />
                            {savingNote ? 'Saving…' : 'Save Note'}
                          </Button>
                          <Button type="button" size="sm" variant="ghost" onClick={() => setEditingNoteId(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink-secondary">{text}</p>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingNoteId(lessonId);
                            setNoteDraft(text);
                          }}
                        >
                          Edit Note
                        </Button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
              No lesson notes yet. Add notes inside any lesson workspace and they will appear here for quick revision.
            </p>
          )
        )}

        {revisionTab === 'bookmarks' && (
          bookmarkedLessons.length > 0 ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {bookmarkedLessons.map(lesson => (
                <div key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-ink-primary">{lesson.title}</p>
                    <p className="text-[11px] text-ink-secondary">{lesson.estimatedMinutes} min</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ButtonLink to={`/learn/${lesson.moduleId}/${lesson.id}`} size="sm" variant="secondary">
                      Open
                    </ButtonLink>
                    <Button type="button" size="sm" variant="ghost" onClick={() => toggleBookmark(lesson.id)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
              No bookmarked lessons yet. Click the bookmark icon next to any lesson above to save it here.
            </p>
          )
        )}

        {revisionTab === 'revision' && (
          <div className="space-y-3">
            {progress.weakSkillTags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-ink-secondary">Weak Topics Flagged:</span>
                {progress.weakSkillTags.map(tag => (
                  <Badge key={tag} variant="amber">{tag}</Badge>
                ))}
              </div>
            )}
            {revisionQueue.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {revisionQueue.map(lesson => (
                  <div key={lesson.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-base/75 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-ink-primary">{lesson.title}</p>
                      <p className="text-[11px] text-ink-secondary">
                        {getCompletedStages(progress, lesson.id).length}/5 stages completed
                      </p>
                    </div>
                    <ButtonLink to={`/learn/${lesson.moduleId}/${lesson.id}`} size="sm" variant="primary">
                      Revise
                    </ButtonLink>
                  </div>
                ))}
              </div>
            ) : progress.weakSkillTags.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line bg-surface-base/60 p-4 text-xs text-ink-secondary">
                No lessons currently queued for revision. Start or complete a mission to track revision items.
              </p>
            ) : null}
          </div>
        )}
      </Card>

      {/* Interactive AI Skill Tree */}
      <InteractiveSkillTree skillScores={progress.skillScores} resumeHref={resumeHref} />
    </div>
  );
}
