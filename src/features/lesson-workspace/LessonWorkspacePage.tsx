import { isModuleUnlocked } from '@content/modules/courseProgress';
import { ModuleAssessment } from './ModuleAssessment';
import { ProgressBar } from '@/features/profile/LearningProgressUI';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Download,
  FileText,
  FolderOpen,
  HelpCircle,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  PlayCircle,
  Send,
  Sliders,
  Sparkles,
  Target,
} from 'lucide-react';
import { LEARNING_STAGES_META, type LearningStageKey } from '@content/schemas/curriculum';
import { useCourseManifest, useModuleLessons } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { LessonPrediction } from './LessonPrediction';
import { downloadLessonStudyPdf } from '@/lib/pdfGenerator';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { ContentBlockRenderer } from '@/components/blocks/ContentBlockRenderer';

const STAGE_ICONS: Record<LearningStageKey, typeof Compass> = {
  discover: Compass,
  watch: PlayCircle,
  understand: BookOpen,
  experiment: Sliders,
  build: Code2,
  evaluate: CheckSquare,
  apply: Briefcase,
  reflect: Sparkles,
};

export function LessonWorkspacePage() {
  const { moduleId = 'mod-01', lessonId = 'les-01-01' } = useParams();
  const navigate = useNavigate();
  const { data: manifestRes } = useCourseManifest();
  const moduleMeta = manifestRes.data.phases
    .flatMap((p) => p.modules)
    .find((m) => m.id === moduleId);
  const { data: lessonsRes } = useModuleLessons(moduleId);
  const lessons = lessonsRes.data;
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];

  const [activeStage, setActiveStage] = useState<LearningStageKey>('discover');
  const [prediction, setPrediction] = useState<{ lessonId: string; choice: number }>();
  const [stageSaveError, setStageSaveError] = useState('');
  const [stageReward, setStageReward] = useState<{ lessonId: string; xp: number }>();
  const [savingStage, setSavingStage] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
    if (lesson) {
      setActiveStage('discover');
      setPrediction(undefined);
      setStageSaveError('');
      setStageReward(undefined);
      setNoteDraft(undefined);
      setReflectionDraft(undefined);
      setNoteSaved(false);
      setReflectionSaved(false);
    }
  }, [lesson?.id, user?.uid]);

  if (progressReady === false) {
    return <p role="status" className="mx-auto max-w-3xl px-4 py-16 text-center text-ink-secondary">Loading learning progress…</p>;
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

  const completedStages = progress.stageProgressMap[lesson.id] ?? [];
  const activeStageIndex = LEARNING_STAGES_META.findIndex((s) => s.key === activeStage);
  const activeStageMeta = LEARNING_STAGES_META[activeStageIndex];
  const stageBlocks = lesson.stages[activeStage].filter((block) => block.type !== 'video');
  const lessonIdx = lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessons[lessonIdx - 1];
  const nextLesson = lessons[lessonIdx + 1];

  const handleCompleteStageAndNext = async () => {
    setStageSaveError('');
    setSavingStage(true);
    try {
      const { xpAwarded } = await completeStage(
        moduleId,
        lesson.id,
        activeStage,
        lesson.skillTags,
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

  return (
    <div className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6">
      {/* Workspace Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-line bg-surface-card p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Link to="/roadmap" className="inline-flex items-center gap-1 font-semibold hover:text-ink-primary transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
              AI Mission Map
            </Link>
            <span>•</span>
            <span className="font-semibold text-violet-600 dark:text-violet-300">
              Module {String(moduleMeta.number).padStart(2, '0')}: {moduleMeta.title}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} min mission
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary">
            Mission {lesson.order} of {lessons.length}: {lesson.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {previewEnabled && <Badge variant="amber">Preview · No XP or saved progress</Badge>}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label="Toggle stage navigation"
          >
            {showSidebar ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{showSidebar ? 'Hide Stages' : 'Show Stages'}</span>
          </Button>

          <Button
            size="sm"
            variant={focusMode ? 'primary' : 'secondary'}
            onClick={() => setFocusMode((f) => !f)}
          >
            {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
          </Button>

          <Button
            size="sm"
            variant={showResources ? 'primary' : 'secondary'}
            onClick={() => {
              if (focusMode) setFocusMode(false);
              setResourcesOpen((v) => !v);
            }}
            aria-expanded={showResources}
          >
            {showResources ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
            <span>{showResources ? 'Hide Resources' : 'Resources & Tutor'}</span>
          </Button>
        </div>
      </div>

      {/* 3-Zone Workspace Grid */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Zone 1: Left Stage Navigation & Module Missions */}
        {showSidebar && (
          <aside className="space-y-4 lg:col-span-3 lg:sticky lg:top-20">
            <Card interaction="spotlight" className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  8-Stage Mission Loop
                </span>
                <Badge variant="violet">{completedStages.length}/8</Badge>
              </div>
              <ProgressBar value={completedStages.length} max={8} label="Lesson stages completed" />

              <nav aria-label="Mission stage navigation" className="relative space-y-1.5 pt-1">
                {LEARNING_STAGES_META.map((st, idx) => {
                  const Icon = STAGE_ICONS[st.key];
                  const isActive = st.key === activeStage;
                  const isDone = completedStages.includes(st.key);
                  return (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => setActiveStage(st.key)}
                      aria-current={isActive ? 'step' : undefined}
                      className={cn(
                        'group relative flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 hover:translate-x-0.5',
                        isActive
                          ? 'border-violet-500 bg-violet-500/15 shadow-sm ring-1 ring-violet-500/35'
                          : isDone
                            ? 'border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-500/50'
                            : 'border-line bg-surface-subtle/50 hover:border-line-strong hover:bg-surface-subtle'
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={cn(
                            'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition-colors',
                            isActive
                              ? 'border-violet-400 bg-violet-600 text-white'
                              : isDone
                                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                                : 'border-line bg-surface-card text-ink-muted group-hover:text-ink-primary'
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-ink-primary truncate">{st.label}</div>
                          <div className="text-[10px] text-ink-muted">Stage 0{idx + 1}</div>
                        </div>
                      </div>
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <ChevronRight
                          className={cn(
                            'h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5',
                            isActive ? 'text-violet-500' : 'text-ink-muted'
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </nav>
            </Card>

            {/* Module Missions List */}
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Module {String(moduleMeta.number).padStart(2, '0')} Missions
                </span>
                <Badge variant="emerald">
                  {lessons.filter((l) => progress.completedLessonIds.includes(l.id)).length}/
                  {lessons.length}
                </Badge>
              </div>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                {lessons.map((l) => {
                  const active = l.id === lesson.id;
                  const done = progress.completedLessonIds.includes(l.id);
                  const stages = progress.stageProgressMap[l.id]?.length ?? 0;
                  return (
                    <Link
                      key={l.id}
                      to={`/learn/${moduleId}/${l.id}`}
                      className={cn(
                        'flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-all hover:translate-x-0.5',
                        active
                          ? 'border-violet-500 bg-violet-500/15 text-ink-primary'
                          : 'border-transparent hover:bg-surface-subtle text-ink-secondary'
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      ) : (
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line-strong font-mono text-[10px]">
                          {l.order}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold leading-snug text-ink-primary">{l.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                          <span>{l.estimatedMinutes}m</span>
                          <span>• {stages}/8 stages</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && navigate(`/learn/${moduleId}/${prevLesson.id}`)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Prev
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && navigate(`/learn/${moduleId}/${nextLesson.id}`)}
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          </aside>
        )}

        {/* Zone 2: Spacious Central Learning Area */}
        <section
          className={cn(
            'space-y-6 min-w-0',
            focusMode
              ? 'lg:col-span-12 mx-auto w-full max-w-4xl'
              : showSidebar && showResources
                ? 'lg:col-span-6'
                : showSidebar || showResources
                  ? 'lg:col-span-9'
                  : 'lg:col-span-12 mx-auto w-full max-w-5xl'
          )}
        >
          {/* Active Stage Banner */}
          <Card interaction="spotlight" className="p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="violet">
                  Stage 0{activeStageIndex + 1} of 08
                </Badge>
                <span className="text-xs font-semibold text-ink-muted">
                  {completedStages.includes(activeStage) ? 'Completed' : 'In Progress'}
                </span>
              </div>
              <h2 className="text-lg font-extrabold tracking-tight text-ink-primary">
                Stage: {activeStageMeta.label}
              </h2>
            </div>

            {!showSidebar && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => setSidebarOpen(true)}>
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                  All 8 Stages
                </Button>
              </div>
            )}
          </Card>

          {/* Module 01 Animated Intro Video (Module 1 only) */}
          {moduleId === 'mod-01' && activeStage === 'discover' && (
            <Card interaction="spotlight" className="p-5 space-y-3 border-violet-500/35">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PlayCircle className="h-4 w-4 text-violet-500" />
                  <h2 className="text-sm font-extrabold text-ink-primary">
                    Module 01 Overview: AI &amp; GenAI Foundations (30s)
                  </h2>
                </div>
                <Badge variant="violet">720p · Captions</Badge>
              </div>
              <video
                controls
                preload="metadata"
                playsInline
                className="aspect-video w-full rounded-xl bg-[#0b1020] border border-line"
                aria-label="Module 01 animated AI introduction"
              >
                <source src="/media/mod-01-intro.mp4" type="video/mp4" />
                <track kind="captions" src="/media/mod-01-intro.en.vtt" srcLang="en" label="English" default />
              </video>
            </Card>
          )}

          {/* Stage 1 Discover Banner */}
          {activeStage === 'discover' && (
            <Card className="p-6 border-blue-500/30 bg-blue-500/5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink-primary">
                  Learning Objectives &amp; Prerequisites
                </h2>
                <Badge variant="blue">Prerequisites: {lesson.prerequisites.join(', ')}</Badge>
              </div>
              <ul className="space-y-2">
                {lesson.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-secondary">
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-blue-500" />
                    <span className="text-ink-primary">{obj}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Stage Blocks */}
          <div className="space-y-6">
            {activeStage === 'watch' && (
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

          {/* Stage 8 Reflect Additions */}
          {activeStage === 'reflect' && (
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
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

              <Card className="p-6 space-y-4">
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
                <Card className="p-5 space-y-3">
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

                <Card className="p-5 space-y-3">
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

              <Card className="p-5 space-y-3">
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

          {/* Sticky Continue Action Bar */}
          <div className="sticky bottom-3 z-30 space-y-2">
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

            <Card className="flex flex-wrap items-center justify-between gap-3 border-line-strong bg-surface-elevated/95 p-4 shadow-lg backdrop-blur-md">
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

              <div className="text-xs font-semibold text-ink-muted">
                Stage {activeStageIndex + 1} of 8 · {activeStageMeta.label}
              </div>

              <Button magnetic size="md" variant="emerald" disabled={savingStage} onClick={handleCompleteStageAndNext}>
                <Sparkles className="h-4 w-4" />
                {activeStageIndex < 7
                  ? 'Continue · Complete Stage'
                  : nextLesson
                    ? 'Continue · Next Mission'
                    : 'Complete Reflection'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          </div>

          <ModuleAssessment moduleId={moduleId} lessonId={lesson.id} />
        </section>

        {/* Zone 3: Collapsible Resources Panel (AI Tutor, Notes, Quick Reference) */}
        {showResources && (
          <aside className="lg:col-span-3 lg:sticky lg:top-20">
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
    </div>
  );
}
