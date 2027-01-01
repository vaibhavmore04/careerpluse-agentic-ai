import { ModuleGame } from './ModuleGame';
import { StudioLearningMap, StudioLessonAtlas, StudioModuleIcon } from './StudioAtlas';
import { StudioDecision } from './StudioDecision';
import { StudioStudyHub } from './StudioStudyHub';
import { enrichStudioLesson } from '@content/modules/enrichStudioLesson';
import { StudioSyllabus } from './StudioSyllabus';
import { StudioConceptMap, StudioGame } from './StudioActivities';
import { getStudioStudy } from '@content/modules/studioStudy';
import { getCompletedStages, isModuleUnlocked } from '@content/modules/courseProgress';
import { ModuleAssessment } from './ModuleAssessment';
import { ProgressBar } from '@/features/profile/LearningProgressUI';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Code2,
  Compass,
  Cpu,
  Download,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  Lightbulb,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Send,
  Sparkles,
  Target,
} from 'lucide-react';
import { LEARNING_STAGES_META, type LearningStageKey } from '@content/schemas/curriculum';
import { useCourseManifest, useModuleLessons } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { LessonPrediction } from './LessonPrediction';
import { downloadLessonStudyPdf } from '@/lib/pdfGenerator';
import { Badge, Button, Card, cn, LoadingPanel } from '@/components/ui/Primitives';
import { ContentBlockRenderer } from '@/components/blocks/ContentBlockRenderer';
import './lessonWorkspace.css';

const STAGE_ICONS: Record<LearningStageKey, typeof Compass> = {
  learn: BookOpen,
  explore: Compass,
  practice: Code2,
  challenge: CheckSquare,
  review: Sparkles,
};

const STAGE_HINTS: Record<LearningStageKey, string> = {
  learn: 'Read the objectives and trace the diagram before moving on—no memorization needed.',
  explore: 'Make a prediction first. Compare the simulated result with the workflow and explain any difference.',
  practice: 'Read the Starter Code Guide, run the checks early, and use Hints or the Debugger Tip if an error appears.',
  challenge: 'Read each scenario carefully—even wrong options explain why a design choice fails in practice.',
  review: 'Flip through the flashcards, download your PDF notes, and write a short reflection in your own words.',
};

export function LessonWorkspacePage({ initialView = 'lesson' }: { initialView?: 'hub' | 'lesson' }) {
  const { moduleId = 'mod-01', lessonId = 'les-01-01' } = useParams();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [studioView, setStudioView] = useState<'hub' | 'lesson'>(initialView);
  const { data: manifestRes } = useCourseManifest();
  const moduleMeta = manifestRes.data.phases
    .flatMap((p) => p.modules)
    .find((m) => m.id === moduleId);
  const { data: lessonsRes } = useModuleLessons(moduleId);
  const lessons = lessonsRes.data;
  const storedLesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const lesson = useMemo(() => storedLesson && enrichStudioLesson(storedLesson), [storedLesson]);

  const [activeStage, setActiveStage] = useState<LearningStageKey>('learn');
  const [prediction, setPrediction] = useState<{ lessonId: string; choice: number }>();
  const [stageSaveError, setStageSaveError] = useState('');
  const [stageReward, setStageReward] = useState<{ lessonId: string; xp: number }>();
  const [savingStage, setSavingStage] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window.matchMedia !== 'function' || window.matchMedia('(min-width: 58rem)').matches);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [resourceTab, setResourceTab] = useState<'tutor' | 'notes' | 'reference'>('tutor');
  const [focusMode, setFocusMode] = useState(false);
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorChat, setTutorChat] = useState<
    Array<{ role: 'user' | 'tutor'; text: string; mode?: string }>
  >([]);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [noteDraft, setNoteDraft] = useState<{ key: string; value: string }>();
  const [noteSaved, setNoteSaved] = useState(false);
  const [reflectionDraft, setReflectionDraft] = useState<{ key: string; value: string }>();
  const [reflectionSaved, setReflectionSaved] = useState(false);
  const [showStageHint, setShowStageHint] = useState(false);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('cp_lesson_bookmarks');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recentLessonIds, setRecentLessonIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('cp_recent_lessons');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const {
    backendMode,
    user,
    progress,
    progressReady,
    previewEnabled,
    syncError,
    completeStage,
    saveLessonNote,
    saveReflection,
    askTutor,
  } = useLearning();
  const currentLessonId = lesson?.id ?? lessonId;
  const draftKey = `${user?.uid ?? backendMode}:${currentLessonId}`;
  const noteText = noteDraft?.key === draftKey ? noteDraft.value : progress.notesByLesson[currentLessonId] ?? '';
  const reflectionText = reflectionDraft?.key === draftKey
    ? reflectionDraft.value : progress.personalReflections[currentLessonId] ?? '';

  useEffect(() => {
    if (lesson && progressReady !== false) {
      const completed = getCompletedStages(progress, lesson.id);
      setActiveStage(LEARNING_STAGES_META.find(stage => !completed.includes(stage.key))?.key ?? 'review');
      setPrediction(undefined);
      setStageSaveError('');
      setStageReward(undefined);
      setNoteDraft(undefined);
      setReflectionDraft(undefined);
      setNoteSaved(false);
      setReflectionSaved(false);
      setRecentLessonIds(prev => {
        const next = [lesson.id, ...prev.filter(id => id !== lesson.id)].slice(0, 6);
        try {
          localStorage.setItem('cp_recent_lessons', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    }
  }, [lesson?.id, user?.uid, progressReady]);

  useEffect(() => {
    if (!['#module-boss', '#module-game'].includes(hash) || !progressReady) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash, currentLessonId, progressReady]);

  if (progressReady === false) {
    return <LoadingPanel>Loading learning progress…</LoadingPanel>;
  }

  if (lesson && !(previewEnabled && moduleMeta?.contentReadiness === 'complete') && !isModuleUnlocked(moduleId, progress)) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
        <Badge variant="amber">Locked</Badge>
        <h1 className="text-2xl font-extrabold text-ink-primary">Module {moduleId.split('-')[1]} is locked</h1>
        <p className="text-sm text-ink-secondary">Complete the preceding module and pass its Boss Battle to continue.</p>
        <Link to="/roadmap"><Button>Return to AI Mission Map</Button></Link>
      </div>
    );
  }

  if (!moduleMeta || !lesson || (previewEnabled && moduleMeta.contentReadiness !== 'complete')) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <Badge variant="amber">Coming Soon</Badge>
        <h1 className="text-2xl font-extrabold text-ink-primary">
          Module {moduleMeta ? `${moduleMeta.number}: ${moduleMeta.title}` : moduleId} Coming Soon
        </h1>
        <p className="text-sm text-ink-secondary">
          All 30 course modules are published. Use the roadmap to find the mission you want.
        </p>
        <Link to="/roadmap">
          <Button>Return to AI Mission Map</Button>
        </Link>
      </div>
    );
  }

  const study = getStudioStudy(moduleId, lesson.order);
  const completedStages = getCompletedStages(progress, lesson.id);
  const activeStageIndex = LEARNING_STAGES_META.findIndex((s) => s.key === activeStage);
  const activeStageMeta = LEARNING_STAGES_META[activeStageIndex];
  const stageBlocks = lesson.stages[activeStage].filter((block) => block.type !== 'video');
  const lessonIdx = lessons.findIndex((l) => l.id === lesson.id);
  const previousLesson = lessons[lessonIdx - 1];
  const nextLesson = lessons[lessonIdx + 1];

  const handleCompleteStageAndNext = async () => {
    setStageSaveError('');
    setSavingStage(true);
    try {
      const { xpAwarded } = await completeStage(
        moduleId,
        lesson.id,
        activeStage,
        prediction?.lessonId === lesson.id ? prediction.choice : undefined
      );
      setStageReward({ lessonId: lesson.id, xp: xpAwarded });
    } catch (error) {
      setStageSaveError(error instanceof Error ? error.message : 'Unable to save this stage.');
      return;
    } finally {
      setSavingStage(false);
    }
    const nextStage = LEARNING_STAGES_META[activeStageIndex + 1];
    if (nextStage) {
      setActiveStage(nextStage.key);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (nextLesson) {
      navigate(`/learn/${moduleId}/${nextLesson.id}`);
    }
  };

  const sendTutorPrompt = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || tutorLoading) return;
    setTutorQuestion('');
    setTutorChat((prev) => [...prev, { role: 'user', text: q }]);
    setTutorLoading(true);
    try {
      const res = await askTutor(lesson.id, lesson.title, q, 'en');
      setTutorChat((prev) => [...prev, { role: 'tutor', text: res.reply, mode: res.mode }]);
    } finally {
      setTutorLoading(false);
    }
  };

  const handleSaveNote = async () => {
    setStageSaveError('');
    try {
      await saveLessonNote(lesson.id, noteText);
    } catch {
      setStageSaveError('Unable to save your note. Try again.');
      return;
    }
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  const handleSaveReflection = async () => {
    setStageSaveError('');
    try {
      await saveReflection(lesson.id, reflectionText);
    } catch {
      setStageSaveError('Unable to save your reflection. Try again.');
      return;
    }
    setReflectionSaved(true);
    setTimeout(() => setReflectionSaved(false), 2000);
  };

  const showSidebar = sidebarOpen && !focusMode;
  const showResources = resourcesOpen && !focusMode;
  const isBookmarked = bookmarks.includes(currentLessonId);

  const toggleBookmark = () => {
    setBookmarks((prev) => {
      const next = prev.includes(currentLessonId)
        ? prev.filter((id) => id !== currentLessonId)
        : [...prev, currentLessonId];
      if (!previewEnabled) {
        try {
          localStorage.setItem('cp_lesson_bookmarks', JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  };

  return (
    <div className="studio-shell mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      {/* Compact Two-Column Workspace Header */}
      <header className="studio-hero mb-4">
        <div className="studio-hero-info flex min-w-0 items-center gap-3">
          <div className="studio-hero-emblem shrink-0" aria-hidden="true">
            <StudioModuleIcon module={moduleMeta.number} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted">
              <Link to="/roadmap" className="inline-flex items-center gap-1 font-semibold hover:text-ink-primary transition-colors">
                <ArrowLeft className="h-3 w-3" />
                AI Mission Map
              </Link>
              <span aria-hidden="true">•</span>
              <span className="font-bold text-violet-600 dark:text-violet-300">
                Module {String(moduleMeta.number).padStart(2, '0')}: {moduleMeta.title}
              </span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {lesson.estimatedMinutes} min
              </span>
              {previewEnabled && (
                <>
                  <span aria-hidden="true">•</span>
                  <Badge variant="amber">Preview</Badge>
                </>
              )}
            </div>
            <h1 className="studio-hero-title">
              {lesson.title}
            </h1>
          </div>
        </div>

        <div className="studio-hero-toolbar" role="toolbar" aria-label="Lesson actions">
          <Button
            size="sm"
            variant={studioView === 'hub' ? 'primary' : 'secondary'}
            onClick={() => setStudioView(v => (v === 'hub' ? 'lesson' : 'hub'))}
            className="studio-toolbar-btn"
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
            <span>{studioView === 'hub' ? 'Back to Lesson' : 'Study Hub'}</span>
          </Button>

          <Button
            size="sm"
            variant={isBookmarked ? 'primary' : 'secondary'}
            onClick={toggleBookmark}
            aria-pressed={isBookmarked}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark mission'}
            className="studio-toolbar-btn"
          >
            <Bookmark className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </Button>

          <Link to="/workbench" className="shrink-0">
            <Button size="sm" variant="secondary" className="studio-toolbar-btn">
              <Cpu className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">AI Lab</span>
            </Button>
          </Link>

          <Button
            size="sm"
            variant={showResources ? 'primary' : 'secondary'}
            onClick={() => {
              if (focusMode) setFocusMode(false);
              setResourcesOpen((v) => !v);
            }}
            aria-controls="studio-resources"
            aria-expanded={showResources}
            className="studio-toolbar-btn"
          >
            {showResources ? <PanelRightClose className="h-3.5 w-3.5 shrink-0" /> : <PanelRightOpen className="h-3.5 w-3.5 shrink-0" />}
            <span>{showResources ? 'Hide Resources' : 'Resources & Tutor'}</span>
          </Button>

          <Button
            size="sm"
            variant="secondary"
            aria-controls="studio-syllabus"
            aria-expanded={showSidebar}
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label="Toggle mission list"
            className="studio-toolbar-btn"
          >
            {showSidebar ? (
              <PanelLeftClose className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{showSidebar ? 'Hide Syllabus' : 'Show Syllabus'}</span>
          </Button>

          <Button
            size="sm"
            variant={focusMode ? 'primary' : 'secondary'}
            onClick={() => setFocusMode((f) => !f)}
            className="studio-toolbar-btn"
          >
            {focusMode ? <Minimize2 className="h-3.5 w-3.5 shrink-0" /> : <Maximize2 className="h-3.5 w-3.5 shrink-0" />}
            <span>{focusMode ? 'Exit Focus Mode' : 'Focus Mode'}</span>
          </Button>
        </div>
      </header>

      {studioView === 'hub' ? (
        <StudioStudyHub
          bookmarks={bookmarks}
          recentLessonIds={recentLessonIds}
          onOpenLesson={(targetModId, targetLessonId) => {
            setStudioView('lesson');
            navigate(`/learn/${targetModId}/${targetLessonId}`);
          }}
          onToggleBookmark={(targetLessonId) => {
            setBookmarks(prev => {
              const next = prev.includes(targetLessonId)
                ? prev.filter(id => id !== targetLessonId)
                : [...prev, targetLessonId];
              if (!previewEnabled) {
                try {
                  localStorage.setItem('cp_lesson_bookmarks', JSON.stringify(next));
                } catch {
                  // Ignore storage quota errors
                }
              }
              return next;
            });
          }}
        />
      ) : (
      <div className="studio-layout" data-syllabus={showSidebar} data-resources={showResources}>
        {showSidebar && (
          <StudioSyllabus key={moduleId} phases={manifestRes.data.phases} moduleId={moduleId} lessonId={lesson.id}
            progress={progress} preview={previewEnabled} bookmarks={bookmarks} />
        )}
        <section className="studio-main min-w-0 space-y-5">
          {/* Primary Five-Stage Tracker + Compact Expandable Mission Route Dropdown */}
          <Card className="studio-progress space-y-3 p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-ink-secondary">Mission {lesson.order} Progress</span>
                <Badge variant="violet">{completedStages.length}/{LEARNING_STAGES_META.length} stages</Badge>
              </div>
              <details className="studio-route-dropdown">
                <summary>
                  <span>Module {String(moduleMeta.number).padStart(2, '0')} Route ({lessons.length} missions)</span>
                  <ChevronDown size={14} aria-hidden="true" />
                </summary>
                <div className="studio-route-dropdown-body">
                  <StudioLearningMap lessons={lessons} current={lesson} completed={progress.completedLessonIds} />
                </div>
              </details>
            </div>

            <ProgressBar value={completedStages.length} max={LEARNING_STAGES_META.length} label="Lesson stages completed" />

            <nav aria-label="Mission stage navigation" className="studio-stage-nav grid gap-1.5 sm:gap-2">
              {LEARNING_STAGES_META.map(stage => {
                const done = completedStages.includes(stage.key);
                const isCurrent = stage.key === activeStage;
                const Icon = STAGE_ICONS[stage.key];
                return (
                  <button
                    key={stage.key}
                    type="button"
                    onClick={() => setActiveStage(stage.key)}
                    aria-current={isCurrent ? 'step' : undefined}
                    data-stage={stage.key}
                    data-complete={done}
                    disabled={savingStage}
                    className="studio-stage-step"
                  >
                    <span className="studio-stage-medallion" aria-hidden="true">
                      <Icon className="h-4 w-4" />
                      {done && <CheckCircle2 className="studio-stage-check" />}
                    </span>
                    <span>{stage.label}</span>
                    {done && <span className="sr-only"> completed</span>}
                  </button>
                );
              })}
            </nav>
          </Card>

          <div key={`${lesson.id}:${activeStage}`} data-stage={activeStage} className="studio-stage-content space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-lg font-extrabold text-ink-primary">Stage: {activeStageMeta.label}</h2>
                <p className="text-xs text-ink-secondary">
                  {activeStageMeta.tagline}{activeStage === 'review' && ' · No additional XP'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowStageHint((v) => !v)}
                aria-expanded={showStageHint}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-ink-secondary hover:text-ink-primary"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                Stage Tip
              </button>
            </header>

            {showStageHint && (
              <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-ink-primary">
                <strong>Tip:</strong> {STAGE_HINTS[activeStage]}
              </div>
            )}

            {activeStage === 'learn' && <StudioLessonAtlas lesson={lesson} module={moduleMeta.number} />}

            {/* Learn objectives */}
            {activeStage === 'learn' && (
              <Card className="studio-objectives-card p-5 sm:p-6 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-primary">
                    <Target className="h-4 w-4 text-violet-600 dark:text-violet-300" aria-hidden="true" />
                    Learning Objectives &amp; Prerequisites
                  </h2>
                  <Badge variant="blue" className="max-w-full whitespace-normal">Prerequisites: {lesson.prerequisites.join(', ')}</Badge>
                </div>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {lesson.objectives.map((obj, idx) => (
                    <li key={obj} className="flex items-start gap-2.5 rounded-xl border border-line bg-surface-card/80 p-3 text-sm leading-relaxed text-ink-secondary">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                        {idx + 1}
                      </span>
                      <span className="text-ink-primary">{obj}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {activeStage === 'explore' && lesson.order === 1 && study && (
              <details className="studio-extra-section">
                <summary>
                  <span>Interactive Workflow Puzzle: {study.game.title}</span>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="mt-3">
                  <StudioGame game={study.game} module={moduleMeta.number} />
                </div>
              </details>
            )}
            {activeStage === 'challenge' && lesson.order === 1 && <StudioDecision moduleId={moduleId} />}

            {/* Stage Blocks */}
            <div className="space-y-6">
              {activeStage === 'explore' && (
                <LessonPrediction
                  lessonId={lesson.id}
                  selected={prediction?.lessonId === lesson.id ? prediction.choice : undefined}
                  onSelect={(choice) => setPrediction({ lessonId: lesson.id, choice })}
                />
              )}
              {stageBlocks.map((block) => (
                <ContentBlockRenderer key={block.id} block={block} lesson={lesson} />
              ))}
            </div>

            {/* Review resources */}
            {activeStage === 'review' && (
              <div className="space-y-6">
                <StudioConceptMap lesson={lesson} />

                <Card interaction="spotlight" reveal className="tone-mint p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-ink-primary">
                      Mission Summary &amp; Key Takeaways
                    </h2>
                    <Button size="sm" variant="secondary" onClick={() => downloadLessonStudyPdf(lesson)}>
                      <Download className="h-3.5 w-3.5" />
                      Quick PDF Export
                    </Button>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-secondary">{lesson.summary}</p>
                  <ul className="space-y-2">
                    {lesson.keyTakeaways.map((kt) => (
                      <li key={kt} className="flex items-start gap-2.5 text-sm text-ink-primary">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>{kt}</span>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card interaction="spotlight" reveal className="tone-lavender p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-ink-primary">Lesson Glossary</h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {lesson.glossary.map((g) => (
                      <div
                        key={g.term}
                        className="rounded-xl border border-line bg-surface-subtle p-4 text-xs space-y-1.5"
                      >
                        <div className="font-bold text-violet-600 dark:text-violet-300">{g.term}</div>
                        <div className="text-ink-primary leading-relaxed">{g.simpleDefinition}</div>
                        <div className="text-[11px] text-ink-muted">
                          Example: {g.everydayExample}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <div className="grid gap-5 md:grid-cols-2">
                  <Card interaction="spotlight" reveal className="tone-peach p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      Common Mistakes &amp; Fixes
                    </div>
                    <div className="space-y-3">
                      {lesson.commonMistakes.map((item) => (
                        <div
                          key={item.mistake}
                          className="rounded-xl border border-line bg-surface-subtle p-3.5 text-xs space-y-1"
                        >
                          <div className="font-bold text-rose-600 dark:text-rose-300">
                            Pitfall: {item.mistake}
                          </div>
                          <div className="text-ink-primary leading-relaxed">Fix: {item.fix}</div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card interaction="spotlight" reveal className="tone-cyan p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                      <HelpCircle className="h-4 w-4 text-cyan-500" />
                      Interview Preparation Q&amp;A
                    </div>
                    <div className="space-y-3">
                      {lesson.interviewQuestions.map((qa) => (
                        <div
                          key={qa.question}
                          className="rounded-xl border border-line bg-surface-subtle p-3.5 text-xs space-y-1"
                        >
                          <div className="font-bold text-ink-primary">{qa.question}</div>
                          <div className="text-ink-secondary leading-relaxed">{qa.answer}</div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>

                <Card interaction="spotlight" reveal className="tone-blue p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                      <Target className="h-4 w-4 text-violet-500" />
                      Personal Reflection &amp; Next Revision Focus
                    </div>
                    {reflectionSaved && (
                      <span className="text-xs font-semibold text-emerald-500">Saved</span>
                    )}
                  </div>
                  {progress.weakSkillTags.length > 0 && (
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-ink-primary">
                      <strong>Recommended Revision:</strong> Revisit{' '}
                      {progress.weakSkillTags.join(', ')} based on your recent quiz check.
                    </div>
                  )}
                  <textarea
                    rows={3}
                    value={reflectionText}
                    onChange={(e) => setReflectionDraft({ key: draftKey, value: e.target.value })}
                    placeholder="In 2–3 sentences, explain today's core concept in your own words..."
                    className="w-full rounded-xl border border-line bg-surface-base p-3 text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
                  />
                  <Button size="sm" variant="secondary" onClick={handleSaveReflection}>
                    Save Reflection
                  </Button>
                </Card>
              </div>
            )}

          </div>

          {/* Sticky Continue Action Bar */}
          <div className="space-y-2 sm:sticky sm:bottom-3 sm:z-30">
            {stageReward?.lessonId === lesson.id && stageReward.xp > 0 && (
              <div role="status" className="learning-reward rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-200 backdrop-blur-md">
                Stage complete: +{stageReward.xp} XP earned
              </div>
            )}
            {(syncError || stageSaveError) && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-700 dark:text-rose-200 backdrop-blur-md">
                {syncError && <p role="alert">{syncError}</p>}
                {stageSaveError && (
                  <p role="alert">
                    {stageSaveError}{' '}
                    <Link className="underline" to="/dashboard">Open dashboard</Link>
                  </p>
                )}
              </div>
            )}

            <Card className="studio-bottom-bar flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={activeStageIndex === 0}
                onClick={() =>
                  setActiveStage(LEARNING_STAGES_META[Math.max(0, activeStageIndex - 1)].key)
                }
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous Stage
              </Button>

              <div className="rounded-full border border-line bg-surface-subtle px-3 py-1 text-xs font-bold text-ink-secondary">
                Stage {activeStageIndex + 1} of {LEARNING_STAGES_META.length} · {activeStageMeta.label}
              </div>

              <Button magnetic size="md" variant="ink" disabled={savingStage} onClick={handleCompleteStageAndNext} className="shadow-md">
                <Sparkles className="h-4 w-4" />
                {activeStageIndex < LEARNING_STAGES_META.length - 1
                  ? 'Continue · Complete Stage'
                  : nextLesson
                    ? 'Continue · Next Mission'
                    : 'Complete Review'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          </div>

          <nav aria-label="Adjacent missions" className="studio-adjacent">
            {previousLesson && <Link to={`/learn/${moduleId}/${previousLesson.id}`}><ArrowLeft size={16} aria-hidden="true" /> {previousLesson.title}</Link>}
            {nextLesson && <Link to={`/learn/${moduleId}/${nextLesson.id}`}>{nextLesson.title} <ArrowRight size={16} aria-hidden="true" /></Link>}
          </nav>
          {!nextLesson && <ModuleGame key={moduleId} module={moduleMeta.number} />}
          <ModuleAssessment moduleId={moduleId} lessonId={lesson.id} />
        </section>

        {/* Zone 3: Collapsible Resources Panel (AI Tutor, Notes, Quick Reference) */}
        {showResources && (
          <aside id="studio-resources" className="studio-resources">
            <Card className="flex h-[640px] flex-col p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-violet-500" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-ink-primary">
                    Resources Panel
                  </span>
                </div>
                <Badge variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}>
                  {backendMode === 'firebase_emulator' ? 'Live' : 'Demo'}
                </Badge>
              </div>

              {/* Resource Tabs */}
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface-base p-1">
                {[
                  { id: 'tutor' as const, label: 'AI Tutor', icon: Bot },
                  { id: 'notes' as const, label: 'Notes', icon: FileText },
                  { id: 'reference' as const, label: 'Brief', icon: BookOpen },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setResourceTab(tab.id)}
                      className={cn(
                        'inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition-colors',
                        resourceTab === tab.id
                          ? 'bg-violet-600 text-white'
                          : 'text-ink-secondary hover:text-ink-primary'
                      )}
                    >
                      <Icon className="h-3 w-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {resourceTab === 'tutor' && (
                <div className="flex flex-1 flex-col min-h-0">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Explain Simply', q: 'Explain this lesson simply for a beginner.' },
                      { label: 'Analogy', q: 'Explain this concept again with a different analogy.' },
                      { label: 'Real Example', q: 'Give me an everyday real-world example.' },
                      { label: 'Hint', q: 'Give me a hint for this lesson lab without spoiling it.' },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => sendTutorPrompt(chip.q)}
                        className="rounded-lg border border-line bg-surface-subtle px-2 py-1 text-[11px] font-semibold text-ink-primary hover:border-violet-500/60 transition-colors"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <div className="my-3 flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs">
                    <div className="rounded-xl border border-line bg-surface-subtle p-3 text-ink-secondary">
                      Scoped to <strong className="text-ink-primary">{lesson.title}</strong>. Ask for
                      examples, hints, or explanations.
                    </div>
                    {tutorChat.map((msg, i) => (
                      <div
                        key={i}
                        className={cn(
                          'rounded-xl p-3 leading-relaxed',
                          msg.role === 'user'
                            ? 'ml-4 bg-violet-600 text-white'
                            : 'mr-2 border border-line bg-surface-subtle text-ink-primary'
                        )}
                      >
                        {msg.text}
                      </div>
                    ))}
                    {tutorLoading && <div className="text-xs italic text-ink-muted">Thinking...</div>}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendTutorPrompt(tutorQuestion);
                    }}
                    className="flex gap-2 border-t border-line pt-3"
                  >
                    <input
                      type="text"
                      value={tutorQuestion}
                      onChange={(e) => setTutorQuestion(e.target.value)}
                      placeholder="Ask AI Tutor..."
                      className="flex-1 rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
                    />
                    <Button type="submit" size="sm" disabled={tutorLoading}>
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </div>
              )}

              {resourceTab === 'notes' && (
                <div className="flex flex-1 flex-col gap-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-secondary">Personal Mission Notes</span>
                    {noteSaved && <span className="font-semibold text-emerald-500">Saved</span>}
                  </div>
                  <textarea
                    value={noteText}
                    onChange={(e) => setNoteDraft({ key: draftKey, value: e.target.value })}
                    placeholder="Write your mission notes, key formulas, or reminders..."
                    className="flex-1 w-full resize-none rounded-xl border border-line bg-surface-base p-3 text-xs leading-relaxed text-ink-primary placeholder:text-ink-muted focus:border-violet-500 focus:outline-none"
                  />
                  <Button size="sm" variant="secondary" className="w-full" onClick={handleSaveNote}>
                    Save Note
                  </Button>
                </div>
              )}

              {resourceTab === 'reference' && (
                <div className="flex-1 space-y-4 overflow-y-auto pr-1 text-xs">
                  <div className="space-y-1.5">
                    <div className="font-bold uppercase tracking-wider text-ink-muted text-[11px]">
                      Mission Objectives
                    </div>
                    <ul className="space-y-1.5">
                      {lesson.objectives.map((obj) => (
                        <li key={obj} className="flex items-start gap-1.5 text-ink-primary">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-bold uppercase tracking-wider text-ink-muted text-[11px]">
                      Key Terms ({lesson.glossary.length})
                    </div>
                    <div className="space-y-1.5">
                      {lesson.glossary.map((g) => (
                        <div key={g.term} className="rounded-lg border border-line bg-surface-subtle p-2.5">
                          <div className="font-bold text-violet-600 dark:text-violet-300">{g.term}</div>
                          <div className="mt-0.5 text-ink-secondary">{g.simpleDefinition}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </aside>
        )}
      </div>
      )}
    </div>
  );
}
