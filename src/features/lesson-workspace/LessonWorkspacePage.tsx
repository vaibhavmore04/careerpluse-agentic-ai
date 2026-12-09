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
  HelpCircle,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Send,
  Sliders,
  Sparkles,
  Target,
} from 'lucide-react';
import { LEARNING_STAGES_META, type LearningStageKey } from '@content/schemas/curriculum';
import { useCourseManifest, useModuleLessons } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { useTheme } from '@/adapters/themeAdapter';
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
  const [stageSaveError, setStageSaveError] = useState('');
  const [savingStage, setSavingStage] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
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
    completeStage,
    saveLessonNote,
    saveReflection,
    askTutor,
  } = useLearning();
  const { assistLang } = useTheme();
  const draftKey = `${user?.uid ?? backendMode}:${lessonId}`;
  const noteText = noteDraft?.key === draftKey ? noteDraft.value : progress.notesByLesson[lessonId] ?? '';
  const reflectionText = reflectionDraft?.key === draftKey
    ? reflectionDraft.value : progress.personalReflections[lessonId] ?? '';

  useEffect(() => {
    if (lesson) {
      setActiveStage('discover');
      setNoteDraft(undefined);
      setReflectionDraft(undefined);
      setNoteSaved(false);
      setReflectionSaved(false);
    }
  }, [lesson?.id, user?.uid]);

  if (!moduleMeta || !lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <Badge variant="amber">Coming Soon</Badge>
        <h1 className="text-2xl font-extrabold text-ink-primary">
          Module {moduleMeta ? `${moduleMeta.number}: ${moduleMeta.title}` : moduleId} Coming Soon
        </h1>
        <p className="text-sm text-ink-secondary">
          Modules 01 and 02 are available now. Upcoming modules will reuse this
          exact 8-stage learning studio as they are published.
        </p>
        <Link to="/roadmap">
          <Button>Return to Curriculum Roadmap</Button>
        </Link>
      </div>
    );
  }

  const completedStages = progress.stageProgressMap[lesson.id] ?? [];
  const activeStageIndex = LEARNING_STAGES_META.findIndex((s) => s.key === activeStage);
  const stageBlocks = lesson.stages[activeStage];
  const lessonIdx = lessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = lessons[lessonIdx - 1];
  const nextLesson = lessons[lessonIdx + 1];

  const handleCompleteStageAndNext = async () => {
    setStageSaveError('');
    setSavingStage(true);
    try {
      await completeStage(moduleId, lesson.id, activeStage, lesson.skillTags);
    } catch (error) {
      setStageSaveError(error instanceof Error ? error.message : 'Unable to save this stage.');
      return;
    } finally {
      setSavingStage(false);
    }
    const nextStage = LEARNING_STAGES_META[activeStageIndex + 1];
    if (nextStage) {
      setActiveStage(nextStage.key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nextLesson) {
      navigate(`/learn/${moduleId}/${nextLesson.id}`);
    } else {
      navigate('/dashboard');
    }
  };

  const sendTutorPrompt = async (promptText: string) => {
    const q = promptText.trim();
    if (!q || tutorLoading) return;
    setTutorQuestion('');
    setTutorChat((prev) => [...prev, { role: 'user', text: q }]);
    setTutorLoading(true);
    try {
      const res = await askTutor(lesson.id, lesson.title, q, assistLang);
      setTutorChat((prev) => [...prev, { role: 'tutor', text: res.reply, mode: res.mode }]);
    } finally {
      setTutorLoading(false);
    }
  };

  const handleSaveNote = async () => {
    await saveLessonNote(lesson.id, noteText);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  };

  const handleSaveReflection = async () => {
    await saveReflection(lesson.id, reflectionText);
    setReflectionSaved(true);
    setTimeout(() => setReflectionSaved(false), 2000);
  };

  const showSidebar = sidebarOpen && !focusMode;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Workspace Header */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-line bg-surface-card p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Link to="/roadmap" className="inline-flex items-center gap-1 hover:text-ink-primary">
              <ArrowLeft className="h-3.5 w-3.5" />
              Roadmap
            </Link>
            <span>•</span>
            <span className="font-semibold text-violet-600 dark:text-violet-300">
              Module {String(moduleMeta.number).padStart(2, '0')}: {moduleMeta.title}
            </span>
          </div>
          <h1 className="text-xl font-extrabold text-ink-primary">
            Lesson {lesson.order} of {lessons.length}: {lesson.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setSidebarOpen((s) => !s)}
            aria-label="Toggle lesson sidebar"
          >
            {showSidebar ? (
              <PanelLeftClose className="h-4 w-4" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">{showSidebar ? 'Hide Menu' : 'Show Menu'}</span>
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
            variant={tutorOpen ? 'primary' : 'secondary'}
            onClick={() => setTutorOpen((v) => !v)}
          >
            <Bot className="h-4 w-4" />
            AI Tutor
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        {showSidebar && (
          <aside className="space-y-4 lg:col-span-3">
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Module {String(moduleMeta.number).padStart(2, '0')} Lessons
                </span>
                <Badge variant="emerald">
                  {lessons.filter((l) => progress.completedLessonIds.includes(l.id)).length}/
                  {lessons.length}
                </Badge>
              </div>
              <div className="space-y-1.5">
                {lessons.map((l) => {
                  const active = l.id === lesson.id;
                  const done = progress.completedLessonIds.includes(l.id);
                  const stages = progress.stageProgressMap[l.id]?.length ?? 0;
                  return (
                    <Link
                      key={l.id}
                      to={`/learn/${moduleId}/${l.id}`}
                      className={cn(
                        'flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors',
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
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {l.estimatedMinutes}m
                          </span>
                          <span>• {stages}/8</span>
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

            {/* Personal Lesson Notes */}
            <Card className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-primary">
                  <FileText className="h-3.5 w-3.5 text-cyan-500" />
                  Personal Notes
                </span>
                {noteSaved && (
                  <span className="text-[11px] font-semibold text-emerald-500">Saved</span>
                )}
              </div>
              <textarea
                rows={4}
                value={noteText}
                onChange={(e) => setNoteDraft({ key: draftKey, value: e.target.value })}
                placeholder="Write notes in EN, Hinglish, or मराठी..."
                className="w-full rounded-xl border border-line bg-surface-base p-2.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-violet-500 focus:outline-none"
              />
              <Button size="sm" variant="secondary" className="w-full" onClick={handleSaveNote}>
                Save Note
              </Button>
            </Card>
          </aside>
        )}

        {/* Main 8-Stage Canvas */}
        <section
          className={cn(
            'space-y-6',
            focusMode
              ? 'lg:col-span-12 mx-auto w-full max-w-4xl'
              : showSidebar && tutorOpen
                ? 'lg:col-span-6'
                : showSidebar || tutorOpen
                  ? 'lg:col-span-9'
                  : 'lg:col-span-12 mx-auto w-full max-w-5xl'
          )}
        >
          {/* Connected 8-Stage Progress Stepper */}
          <Card className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-bold text-ink-primary">AI Engineer Learning Loop</span>
              <span className="font-mono text-ink-muted">
                {completedStages.length}/8 stages completed
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 xl:grid-cols-8">
              {LEARNING_STAGES_META.map((st) => {
                const Icon = STAGE_ICONS[st.key];
                const isActive = st.key === activeStage;
                const isDone = completedStages.includes(st.key);
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => setActiveStage(st.key)}
                    className={cn(
                      'flex flex-col items-start rounded-xl border p-2.5 text-left transition-all',
                      isActive
                        ? 'border-violet-500 bg-violet-500/15 ring-1 ring-violet-500/40'
                        : isDone
                          ? 'border-emerald-500/35 bg-emerald-500/10'
                          : 'border-line bg-surface-subtle/50 hover:border-line-strong'
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon
                        className={cn(
                          'h-3.5 w-3.5',
                          isActive
                            ? 'text-violet-600 dark:text-violet-300'
                            : isDone
                              ? 'text-emerald-500'
                              : 'text-ink-muted'
                        )}
                      />
                      {isDone ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <span className="font-mono text-[10px] text-ink-muted">0{st.order}</span>
                      )}
                    </div>
                    <div className="mt-1.5 text-xs font-bold text-ink-primary">{st.label}</div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Stage 1 Discover Banner */}
          {activeStage === 'discover' && (
            <Card className="p-5 border-blue-500/30 bg-blue-500/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-ink-primary">
                  Learning Objectives & Prerequisites
                </h2>
                <Badge variant="blue">Prerequisites: {lesson.prerequisites.join(', ')}</Badge>
              </div>
              <ul className="space-y-1.5">
                {lesson.objectives.map((obj) => (
                  <li key={obj} className="flex items-start gap-2 text-xs text-ink-secondary">
                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-500" />
                    <span className="text-ink-primary">{obj}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Stage Blocks */}
          <div className="space-y-5">
            {stageBlocks.map((block) => (
              <ContentBlockRenderer key={block.id} block={block} lesson={lesson} />
            ))}
          </div>

          {/* Stage 8 Reflect Additions: Summary, Glossary, Takeaways, Mistakes, Interviews, Reflection */}
          {activeStage === 'reflect' && (
            <div className="space-y-5">
              <Card className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-ink-primary">
                    Lesson Summary & Key Takeaways
                  </h2>
                  <Button size="sm" variant="secondary" onClick={() => downloadLessonStudyPdf(lesson)}>
                    <Download className="h-3.5 w-3.5" />
                    Quick PDF Export
                  </Button>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">{lesson.summary}</p>
                <ul className="space-y-1.5">
                  {lesson.keyTakeaways.map((kt) => (
                    <li key={kt} className="flex items-start gap-2 text-xs text-ink-primary">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{kt}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="p-6 space-y-3">
                <h2 className="text-base font-extrabold text-ink-primary">Lesson Glossary</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {lesson.glossary.map((g) => (
                    <div
                      key={g.term}
                      className="rounded-xl border border-line bg-surface-subtle p-3.5 text-xs space-y-1"
                    >
                      <div className="font-bold text-violet-600 dark:text-violet-300">{g.term}</div>
                      <div className="text-ink-primary">{g.simpleDefinition}</div>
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
                    Common Mistakes & Fixes
                  </div>
                  <div className="space-y-3">
                    {lesson.commonMistakes.map((item) => (
                      <div
                        key={item.mistake}
                        className="rounded-xl border border-line bg-surface-subtle p-3 text-xs space-y-1"
                      >
                        <div className="font-bold text-rose-600 dark:text-rose-300">
                          Pitfall: {item.mistake}
                        </div>
                        <div className="text-ink-primary">Fix: {item.fix}</div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                    <HelpCircle className="h-4 w-4 text-cyan-500" />
                    Interview Preparation Q&A
                  </div>
                  <div className="space-y-3">
                    {lesson.interviewQuestions.map((qa) => (
                      <div
                        key={qa.question}
                        className="rounded-xl border border-line bg-surface-subtle p-3 text-xs space-y-1"
                      >
                        <div className="font-bold text-ink-primary">{qa.question}</div>
                        <div className="text-ink-secondary">{qa.answer}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Personal Reflection + Revision Recommendation */}
              <Card className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                    <Target className="h-4 w-4 text-violet-500" />
                    Personal Reflection & Next Revision Focus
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

          {/* Stage Footer Controls */}
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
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

            <div className="text-xs font-medium text-ink-muted">
              Stage {activeStageIndex + 1} of 8 ({LEARNING_STAGES_META[activeStageIndex].label})
            </div>

            {stageSaveError && <p role="alert" className="text-xs text-red-500">
              {stageSaveError}{' '}
              <Link className="underline" to="/dashboard">Open dashboard</Link>
            </p>}
            <Button size="sm" variant="emerald" disabled={savingStage} onClick={handleCompleteStageAndNext}>
              <Sparkles className="h-3.5 w-3.5" />
              {activeStageIndex < 7
                ? 'Complete Stage & Next'
                : nextLesson
                  ? 'Complete Lesson & Next Lesson'
                  : 'Finish Module & View Dashboard'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Card>
        </section>

        {/* Right Drawer: Context-Aware AI Tutor */}
        {tutorOpen && (
          <aside className="lg:col-span-3">
            <Card className="sticky top-20 flex h-[600px] flex-col p-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-violet-500" />
                  <span className="text-xs font-bold text-ink-primary">AI Study Tutor</span>
                </div>
                <Badge variant={backendMode === 'firebase_emulator' ? 'emerald' : 'amber'}>
                  {backendMode === 'firebase_emulator' ? 'Live Proxy' : 'Simulated'} •{' '}
                  {assistLang.toUpperCase()}
                </Badge>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[
                  { label: 'Explain Simply', q: 'Explain this lesson simply for a beginner.' },
                  { label: 'Explain Again', q: 'Explain this concept again with a different analogy.' },
                  { label: 'Real Example', q: 'Give me an everyday real-world example.' },
                  { label: 'Give a Hint', q: 'Give me a hint for this lesson lab without spoiling it.' },
                  { label: 'Summary', q: 'Give me a quick revision summary of this lesson.' },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => sendTutorPrompt(chip.q)}
                    className="rounded-lg border border-line bg-surface-subtle px-2 py-1 text-[11px] font-semibold text-ink-primary hover:border-violet-500/60"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="my-3 flex-1 space-y-2.5 overflow-y-auto pr-1 text-xs">
                <div className="rounded-xl border border-line bg-surface-subtle p-3 text-ink-secondary">
                  Scoped to <strong className="text-ink-primary">{lesson.title}</strong>. Ask for
                  examples, hints, or explanations in {assistLang.toUpperCase()} (will not reveal
                  assessment answer keys).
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
                  placeholder="Ask a doubt..."
                  className="flex-1 rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
                />
                <Button type="submit" size="sm" disabled={tutorLoading}>
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </form>
            </Card>
          </aside>
        )}
      </div>
    </div>
  );
}
