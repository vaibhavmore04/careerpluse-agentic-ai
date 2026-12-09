import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  GitBranch,
  Layers,
  List,
  Lock,
  Play,
  Search,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCourseManifest, useModuleLessons } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

const PHASE_ICONS = [Brain, Bot, Layers, Shield, Cpu, Briefcase];

export function RoadmapPage() {
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const { data: mod1LessonsRes } = useModuleLessons('mod-01');
  const mod1Lessons = mod1LessonsRes.data;
  const { data: mod2LessonsRes } = useModuleLessons('mod-02');
  const getLessons = (modId: string) =>
    modId === 'mod-01' ? mod1Lessons : modId === 'mod-02' ? mod2LessonsRes.data : [];
  const [searchParams] = useSearchParams();
  const initialPhase = searchParams.get('phase') ?? 'all';

  const [viewMode, setViewMode] = useState<'journey' | 'detailed'>('journey');
  const [selectedPhase, setSelectedPhase] = useState<string>(initialPhase);
  const [query, setQuery] = useState('');
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({
    'phase-2': true,
    'phase-3': true,
    'phase-4': true,
    'phase-5': true,
    'phase-6': true,
  });
  const [expandedModuleId, setExpandedModuleId] = useState<string>('mod-01');
  const [journeyExpandedPhase, setJourneyExpandedPhase] = useState<string>(
    initialPhase !== 'all' ? initialPhase : 'phase-1'
  );

  const { progress, enrollCourse } = useLearning();

  const filteredPhases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.phases
      .filter((p) => selectedPhase === 'all' || p.id === selectedPhase)
      .map((phase) => ({
        ...phase,
        modules: phase.modules.filter(
          (m) =>
            !q ||
            m.title.toLowerCase().includes(q) ||
            m.summary.toLowerCase().includes(q) ||
            m.topics.some((t) => t.toLowerCase().includes(q)) ||
            m.tools.some((t) => t.toLowerCase().includes(q))
        ),
      }))
      .filter((p) => p.modules.length > 0);
  }, [manifest.phases, query, selectedPhase]);

  const totalTargetLabs = manifest.phases
    .flatMap((p) => p.modules)
    .reduce((sum, m) => sum + m.targetLabsCount, 0);

  const resumeHref = `/learn/${progress.currentModuleId || 'mod-01'}/${progress.currentLessonId || 'les-01-01'}`;

  const togglePhaseCollapse = (phaseId: string) => {
    setCollapsedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Badge variant="violet">Interactive 6-Phase Curriculum</Badge>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-primary">
            30-Module Agentic AI & GenAI Roadmap
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            6 Phases • 30 Modules • {totalTargetLabs}+ Target Practical Labs • 20–28 Weeks.
            Modules 01–02 are Available Now; Modules 03–30 are Coming Soon.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to={resumeHref}>
            <Button size="sm">
              <Play className="h-3.5 w-3.5" />
              Resume Learning
            </Button>
          </Link>

          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-card p-1">
            <button
              type="button"
              onClick={() => enrollCourse('guided')}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                progress.progressionMode === 'guided'
                  ? 'bg-violet-600 text-white'
                  : 'text-ink-secondary hover:bg-surface-subtle'
              )}
            >
              Guided Mode
            </button>
            <button
              type="button"
              onClick={() => enrollCourse('fast_track')}
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors',
                progress.progressionMode === 'fast_track'
                  ? 'bg-cyan-600 text-white'
                  : 'text-ink-secondary hover:bg-surface-subtle'
              )}
              title="Browse any module freely without unlocking unearned lab/quiz completion"
            >
              Fast-Track Mode
            </button>
          </div>
        </div>
      </div>

      {/* View Switcher + Search + Jump-to-Phase */}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface-card p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex rounded-xl border border-line bg-surface-base p-1 w-fit">
            <button
              type="button"
              onClick={() => setViewMode('journey')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors',
                viewMode === 'journey'
                  ? 'bg-violet-600 text-white'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <GitBranch className="h-3.5 w-3.5" />
              Visual Learning Journey
            </button>
            <button
              type="button"
              onClick={() => setViewMode('detailed')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors',
                viewMode === 'detailed'
                  ? 'bg-violet-600 text-white'
                  : 'text-ink-secondary hover:text-ink-primary'
              )}
            >
              <List className="h-3.5 w-3.5" />
              Detailed Curriculum List
            </button>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) {
                  setViewMode('detailed');
                  setCollapsedPhases({});
                }
              }}
              placeholder="Search topic or tool (LangGraph, RAG, LoRA)..."
              className="w-full rounded-xl border border-line bg-surface-base py-2 pl-9 pr-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Jump-to-Phase Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Jump to Phase:
          </span>
          <button
            type="button"
            onClick={() => setSelectedPhase('all')}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors',
              selectedPhase === 'all'
                ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                : 'border-line bg-surface-base text-ink-secondary hover:bg-surface-subtle'
            )}
          >
            All 6 Phases
          </button>
          {manifest.phases.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedPhase(p.id);
                setJourneyExpandedPhase(p.id);
                setCollapsedPhases((prev) => ({ ...prev, [p.id]: false }));
              }}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors',
                selectedPhase === p.id
                  ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                  : 'border-line bg-surface-base text-ink-secondary hover:bg-surface-subtle'
              )}
            >
              P{p.number}: {p.title}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: Visual Learning Journey */}
      {viewMode === 'journey' && (
        <div className="relative space-y-6 before:hidden md:before:block md:before:absolute md:before:left-7 md:before:top-8 md:before:bottom-8 md:before:w-0.5 md:before:bg-line">
          {filteredPhases.map((phase, pIdx) => {
            const Icon = PHASE_ICONS[pIdx % PHASE_ICONS.length];
            const isExpanded = journeyExpandedPhase === phase.id;
            const availableMods = phase.modules.filter((m) => m.contentReadiness === 'complete');
            const mod1Lessons = availableMods.flatMap((m) => getLessons(m.id));
            const completedMod1 = mod1Lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;

            return (
              <div key={phase.id} className="relative md:pl-16">
                <div
                  className={cn(
                    'hidden md:flex absolute left-2 top-5 h-11 w-11 items-center justify-center rounded-2xl border-2 shadow-sm',
                    availableMods.length > 0
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-line-strong bg-surface-card text-ink-secondary'
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <Card className="p-6 space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={phase.accentColor}>
                          Phase {phase.number} • {phase.weeksRange}
                        </Badge>
                        <Badge variant={availableMods.length > 0 ? 'emerald' : 'default'}>
                          {availableMods.length > 0
                            ? `${availableMods.length}/5 Modules Available Now`
                            : 'Coming Soon'}
                        </Badge>
                      </div>
                      <h2 className="text-xl font-extrabold text-ink-primary">{phase.title}</h2>
                      <p className="text-xs leading-relaxed text-ink-secondary">{phase.subtitle}</p>
                    </div>

                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setJourneyExpandedPhase(isExpanded ? '' : phase.id)}
                    >
                      {isExpanded ? 'Hide Modules' : `Inspect ${phase.modules.length} Modules`}
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  {/* Actual Progress + Skills + Project Milestone */}
                  <div className="grid gap-3 rounded-xl border border-line bg-surface-subtle p-4 md:grid-cols-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-ink-muted">
                        Actual Phase Progress
                      </div>
                      <div className="mt-1 text-xs font-bold text-ink-primary">
                        {mod1Lessons.length > 0
                          ? `${completedMod1} / ${mod1Lessons.length} Lessons Completed`
                          : '0 / 0 Available Yet'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase text-ink-muted">
                        Skills Acquired
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {phase.skillsAcquired.slice(0, 3).map((sk) => (
                          <span
                            key={sk}
                            className="rounded bg-surface-card px-1.5 py-0.5 text-[11px] text-ink-primary border border-line"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase text-ink-muted">
                        Project Milestone
                      </div>
                      <div className="mt-1 text-xs font-semibold text-ink-primary">
                        {phase.projectMilestone}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-2">
                      {phase.modules.map((mod) => (
                        <div
                          key={mod.id}
                          className="flex flex-col justify-between rounded-xl border border-line bg-surface-base p-4 space-y-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-300">
                                Module {String(mod.number).padStart(2, '0')}
                              </span>
                              <Badge
                                variant={mod.contentReadiness === 'complete' ? 'emerald' : 'default'}
                              >
                                {mod.contentReadiness === 'complete'
                                  ? 'Available Now'
                                  : 'Coming Soon'}
                              </Badge>
                            </div>
                            <h3 className="mt-1.5 text-sm font-bold text-ink-primary">
                              {mod.title}
                            </h3>
                            <p className="mt-1 text-xs text-ink-secondary line-clamp-2">
                              {mod.summary}
                            </p>
                          </div>

                          {mod.contentReadiness === 'complete' ? (
                            <Link to="/learn/mod-01/les-01-01">
                              <Button size="sm" className="w-full">
                                Open Module 01
                              </Button>
                            </Link>
                          ) : (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full"
                              onClick={() => {
                                setViewMode('detailed');
                                setCollapsedPhases((prev) => ({ ...prev, [phase.id]: false }));
                                setExpandedModuleId(mod.id);
                              }}
                            >
                              View Syllabus Topics
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: Detailed Curriculum List */}
      {viewMode === 'detailed' && (
        <div className="space-y-6">
          {filteredPhases.map((phase) => {
            const isPhaseCollapsed = Boolean(collapsedPhases[phase.id]);
            return (
              <section key={phase.id} className="space-y-3">
                <button
                  type="button"
                  onClick={() => togglePhaseCollapse(phase.id)}
                  className="flex w-full items-center justify-between rounded-2xl border border-line bg-surface-card p-4 text-left hover:bg-surface-subtle/60 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant={phase.accentColor}>Phase {phase.number}</Badge>
                    <h2 className="text-lg font-extrabold text-ink-primary">{phase.title}</h2>
                    <span className="text-xs text-ink-muted">({phase.weeksRange})</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                    <span>{phase.modules.length} Modules</span>
                    {isPhaseCollapsed ? (
                      <ChevronRight className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </button>

                {!isPhaseCollapsed && (
                  <div className="space-y-3 pl-2 sm:pl-4">
                    {phase.modules.map((mod) => {
                      const expanded = expandedModuleId === mod.id;
                      const lessons = getLessons(mod.id);
                      const completedInMod = lessons.filter((l) =>
                        progress.completedLessonIds.includes(l.id)
                      ).length;

                      return (
                        <Card key={mod.id} className="overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setExpandedModuleId(expanded ? '' : mod.id)}
                            className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-surface-subtle/60 transition-colors"
                          >
                            <div className="flex items-start gap-4">
                              <div
                                className={cn(
                                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold',
                                  mod.contentReadiness === 'complete'
                                    ? 'bg-violet-600 text-white'
                                    : 'border border-line bg-surface-subtle text-ink-primary'
                                )}
                              >
                                M{String(mod.number).padStart(2, '0')}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base font-bold text-ink-primary">
                                    {mod.title}
                                  </h3>
                                  {mod.contentReadiness === 'complete' ? (
                                    <Badge variant="emerald">
                                      <Sparkles className="h-3 w-3" />
                                      Available Now ({completedInMod}/{lessons.length} Lessons)
                                    </Badge>
                                  ) : (
                                    <Badge variant="default">Coming Soon</Badge>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-ink-secondary">{mod.summary}</p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {mod.topics.map((topic) => (
                                    <span
                                      key={topic}
                                      className="rounded-md border border-line bg-surface-base px-2 py-0.5 text-[11px] font-medium text-ink-secondary"
                                    >
                                      {topic}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              <span className="hidden sm:inline text-xs font-semibold text-ink-muted">
                                {mod.targetLabsCount} target labs
                              </span>
                              {expanded ? (
                                <ChevronDown className="h-5 w-5 text-ink-muted" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-ink-muted" />
                              )}
                            </div>
                          </button>

                          {expanded && (
                            <div className="border-t border-line bg-surface-subtle/40 p-5 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                                  <Wrench className="h-3.5 w-3.5 text-cyan-500" />
                                  <span className="font-semibold">Tools:</span>
                                  {mod.tools.map((t) => (
                                    <span
                                      key={t}
                                      className="rounded bg-surface-card px-2 py-0.5 font-mono text-[11px] text-ink-primary border border-line"
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                                {mod.contentReadiness === 'complete' && (
                                  <Link to={`/learn/${mod.id}/${lessons[0]?.id ?? mod.chapters[0]?.lessons[0]?.id}`}>
                                    <Button size="sm">
                                      <Play className="h-3.5 w-3.5" />
                                      Open Module {String(mod.number).padStart(2, '0')}
                                    </Button>
                                  </Link>
                                )}
                              </div>

                              {lessons.length > 0 ? (
                                <div className="space-y-4">
                                  {mod.chapters.map((chap) => (
                                    <div key={chap.id} className="space-y-2">
                                      <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                                        Chapter {chap.order}: {chap.title}
                                      </div>
                                      <div className="grid gap-2">
                                        {chap.lessons.map((les) => {
                                          const isDone = progress.completedLessonIds.includes(
                                            les.id
                                          );
                                          const stagesDone =
                                            progress.stageProgressMap[les.id]?.length ?? 0;
                                          return (
                                            <Link
                                              key={les.id}
                                              to={`/learn/${mod.id}/${les.id}`}
                                              className="flex items-center justify-between rounded-xl border border-line bg-surface-card p-3.5 hover:border-violet-500/60 transition-colors"
                                            >
                                              <div className="flex items-center gap-3">
                                                {isDone ? (
                                                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                                ) : (
                                                  <Play className="h-4 w-4 text-violet-500" />
                                                )}
                                                <div>
                                                  <div className="text-sm font-bold text-ink-primary">
                                                    {les.order}. {les.title}
                                                  </div>
                                                  <div className="mt-0.5 flex items-center gap-3 text-xs text-ink-muted">
                                                    <span className="inline-flex items-center gap-1">
                                                      <Clock className="h-3 w-3" />
                                                      {les.estimatedMinutes} mins
                                                    </span>
                                                    <span>8-Stage Loop: {stagesDone}/8</span>
                                                  </div>
                                                </div>
                                              </div>
                                              <Button
                                                size="sm"
                                                variant={isDone ? 'secondary' : 'primary'}
                                              >
                                                {isDone ? 'Review' : 'Start'}
                                              </Button>
                                            </Link>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-card p-4 text-xs text-ink-secondary">
                                  <Lock className="h-4 w-4 shrink-0 text-ink-muted" />
                                  <span>
                                    Coming Soon — Full lessons, guided labs, and assessments for
                                    Module {String(mod.number).padStart(2, '0')} are scheduled in
                                    upcoming curriculum phases.
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
