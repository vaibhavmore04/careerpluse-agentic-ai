import { CareerPreparation } from '@/features/landing/GraduationSection';
import { CourseCertificateSection } from '@/features/profile/CourseCertificateSection';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { BentoPanel } from '@/components/ui/PremiumMotion';
import { COURSE_XP, getCompletedStages, getCourseProgress, moduleBudget } from '@content/modules/courseProgress';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  GitBranch,
  Layers,
  List,
  Lock,
  Network,
  Play,
  Search,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  Zap,
} from 'lucide-react';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { getLessonsForModule } from '@/services/contentService';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { CardArtwork, phaseCover } from '@/components/ui/CardArtwork';
import { AIOdysseyMap } from '@/components/odyssey/AIOdysseyMap';
import { useLandingMotion } from '@/components/landing/LandingMotion';
import './missionMap.css';

const PHASE_ICONS = [Brain, Bot, Layers, Shield, Cpu, Briefcase];
const missionEase = [0.2, 0.7, 0.25, 1] as const;

export function RoadmapPage() {
  const map = useLandingMotion();
  const reducedMotion = useReducedMotion();
  const revealPhases = !reducedMotion && typeof IntersectionObserver !== 'undefined';
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const [searchParams, setSearchParams] = useSearchParams();
  const activePhaseId = searchParams.get('phase');
  const requestedView = searchParams.get('view');
  const journeyStart = useRef<HTMLDivElement>(null);
  const focusJourney = useRef(false);

  const [viewMode, setViewMode] = useState<'journey' | 'odyssey' | 'detailed'>(() =>
    requestedView === 'odyssey' || requestedView === 'adventure' ? 'odyssey' : 'journey'
  );
  const [query, setQuery] = useState('');
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({
    'phase-2': true,
    'phase-3': true,
    'phase-4': true,
    'phase-5': true,
    'phase-6': true,
  });
  const [expandedModuleId, setExpandedModuleId] = useState<string>('mod-01');

  useEffect(() => {
    if (activePhaseId && manifest.phases.some((p) => p.id === activePhaseId)) setViewMode('journey');
    else if (requestedView === 'odyssey' || requestedView === 'adventure') setViewMode('odyssey');
    if (focusJourney.current) {
      focusJourney.current = false;
      journeyStart.current?.focus({ preventScroll: true });
      journeyStart.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
    }
  }, [activePhaseId, manifest.phases, requestedView]);

  const { progress, enrollCourse, previewEnabled, setPreviewEnabled } = useLearning();
  const { unlockedModuleIds, completedModuleIds } = getCourseProgress(progress);
  const canOpen = (mod: { id: string; contentReadiness: string }) =>
    mod.contentReadiness === 'complete' && (previewEnabled || unlockedModuleIds.includes(mod.id));

  const filteredPhases = useMemo(() => {
    const q = query.trim().toLowerCase();
    return manifest.phases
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
  }, [manifest.phases, query]);

  const totalTargetLabs = manifest.phases
    .flatMap((p) => p.modules)
    .reduce((sum, m) => sum + m.targetLabsCount, 0);

  const resumeHref = `/learn/${progress.currentModuleId || 'mod-01'}/${progress.currentLessonId || 'les-01-01'}`;

  const activePhaseIndex = activePhaseId
    ? manifest.phases.findIndex((p) => p.id === activePhaseId)
    : -1;
  const activePhase = activePhaseIndex >= 0 ? manifest.phases[activePhaseIndex] : null;
  const prevPhase = activePhaseIndex > 0 ? manifest.phases[activePhaseIndex - 1] : null;
  const nextPhase =
    activePhaseIndex >= 0 && activePhaseIndex < manifest.phases.length - 1
      ? manifest.phases[activePhaseIndex + 1]
      : null;

  const openPhaseDetail = (phaseId: string) => {
    focusJourney.current = true;
    setViewMode('journey');
    setSearchParams({ phase: phaseId });
  };

  const backToAllPhases = () => {
    focusJourney.current = true;
    setSearchParams({});
  };

  const togglePhaseCollapse = (phaseId: string) => {
    setCollapsedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  return (
    <div ref={map} className="mission-map mx-auto max-w-screen-2xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div data-landing-parallax="hero" className="page-intro mission-header flex flex-col gap-5 rounded-3xl border border-line lg:flex-row lg:items-center lg:justify-between">
        <div className="mission-header-art" aria-hidden="true"><Cpu /><Network /></div>
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue" shine>AI Mission Map</Badge>
            <span className="text-xs font-semibold text-ink-secondary">
              {unlockedModuleIds.length}/30 Unlocked · {completedModuleIds.length}/30 Cleared
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
            30-Module Agentic AI &amp; GenAI Roadmap
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Master Agentic AI step by step. Select any phase to inspect its 5 modules, missions, and Boss Battles.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-bold text-ink-primary">
            <span className="mission-stat-pill">6 Phases</span>
            <span className="mission-stat-pill">30 Modules</span>
            <span className="mission-stat-pill">{totalTargetLabs} Coding Labs</span>
            <span className="mission-stat-pill">{COURSE_XP.toLocaleString()} XP</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {import.meta.env.DEV && (
            <div className="flex flex-col gap-1">
              <Button size="sm" variant={previewEnabled ? 'primary' : 'secondary'}
                aria-pressed={previewEnabled} onClick={() => setPreviewEnabled(!previewEnabled)}>
                Preview Mode
              </Button>
              {previewEnabled && <span role="status" className="text-xs text-ink-muted">On · Mission activity is not saved</span>}
            </div>
          )}
          <Link to={resumeHref}>
            <Button variant="ink" size="sm" magnetic>
              <Play className="h-3.5 w-3.5" />
              Resume Mission
            </Button>
          </Link>

          <div className="flex items-center gap-1 rounded-full border border-line bg-surface-subtle p-1">
            <button
              type="button"
              disabled={previewEnabled}
              onClick={() => enrollCourse('guided')}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                progress.progressionMode === 'guided'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-surface-card'
              )}
            >
              Guided Mode
            </button>
            <button
              type="button"
              disabled={previewEnabled}
              onClick={() => enrollCourse('fast_track')}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold transition-colors',
                progress.progressionMode === 'fast_track'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-surface-card'
              )}
              title="Browse any syllabus; mission access still follows the same prerequisites"
            >
              Fast-Track Mode
            </button>
          </div>
        </div>
      </div>

      {/* View Switcher + Search Bar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-surface-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="inline-flex flex-wrap rounded-full border border-line bg-surface-subtle p-1 w-fit">
          <button
            type="button"
            onClick={() => setViewMode('journey')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
              viewMode === 'journey'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            <GitBranch className="h-3.5 w-3.5" />
            Visual Learning Journey
          </button>
          <button
            type="button"
            onClick={() => setViewMode('odyssey')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
              viewMode === 'odyssey'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            <Compass className="h-3.5 w-3.5" />
            AI Odyssey Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode('detailed')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
              viewMode === 'detailed'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-ink-secondary hover:text-ink-primary'
            )}
          >
            <List className="h-3.5 w-3.5" />
            Detailed Mission Index
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-ink-muted" />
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

      <div ref={journeyStart} tabIndex={-1} className="!mt-0 scroll-mt-28" />
      {viewMode === 'odyssey' && (
        <AIOdysseyMap
          phases={manifest.phases}
          progress={progress}
          previewEnabled={previewEnabled}
          mode="roadmap"
        />
      )}
      {/* LEVEL 1: 3x2 Phase Overview Grid */}
      {viewMode === 'journey' && !activePhase && (
          <div className="mission-grid grid gap-5">
          {manifest.phases.map((phase, pIdx) => {
            const phaseXp = phase.modules.reduce((sum, m) => sum + moduleBudget(m.number), 0);
            const phaseLessons = phase.modules.flatMap((m) => getLessonsForModule(m.id));
            const phaseCompleted = phaseLessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const phaseModulesDone = phase.modules.filter((m) => completedModuleIds.includes(m.id)).length;
            const phaseUnlocked = phase.modules.some((m) => canOpen(m));
            const phaseCleared = phase.modules.every((m) => completedModuleIds.includes(m.id));
            const phaseCurrent = phase.modules.some(
              (m) => m.id === progress.currentModuleId && !completedModuleIds.includes(m.id)
            );
            const phasePct = phaseLessons.length > 0 ? Math.round((phaseCompleted / phaseLessons.length) * 100) : 0;
            const phaseState = phaseCleared ? 'completed' : phaseCurrent ? 'active' : phaseUnlocked ? 'unlocked' : 'locked';

            return (
              <motion.div
                key={phase.id}
                className="mission-phase"
                initial={revealPhases ? { opacity: 0.35, y: 14, rotateX: 7 } : false}
                whileInView={revealPhases ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.3, delay: reducedMotion ? 0 : pIdx * 0.028, ease: missionEase }}
              >
                <Card
                  interaction="tilt"
                  data-state={phaseState}
                  className={cn(
                    'artwork-surface mission-phase-card flex h-full flex-col',
                    phaseCleared
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : phaseCurrent
                        ? 'mission-current'
                        : phaseUnlocked
                          ? 'border-blue-500/35'
                          : 'border-line opacity-90'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => openPhaseDetail(phase.id)}
                    className="mission-phase-button flex flex-1 flex-col gap-3.5 rounded-[inherit] px-4 pb-4 text-left sm:px-5 sm:pb-5"
                  >
                    <span className="mission-cover"><CardArtwork src={phaseCover(phase.number)} /></span>
                    <div className="w-full space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                          Phase {phase.number} · {phase.weeksRange}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="violet">{phaseXp} XP</Badge>
                          <Badge
                            shine={phaseCurrent || phaseCleared}
                            variant={phaseCleared ? 'emerald' : phaseCurrent ? 'blue' : phaseUnlocked ? 'cyan' : 'default'}
                          >
                            {phaseCleared ? (
                              <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Completed</span>
                            ) : phaseCurrent ? (
                              'Active'
                            ) : phaseUnlocked ? (
                              previewEnabled ? 'Preview' : 'Unlocked'
                            ) : (
                              <span className="mission-lock inline-flex items-center gap-1">
                                <Lock className="h-3 w-3" aria-hidden="true" /> Locked
                              </span>
                            )}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-lg font-extrabold text-ink-primary leading-snug">
                          {phase.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-ink-secondary line-clamp-2">
                          {phase.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto w-full space-y-2.5 border-t border-line pt-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink-secondary">
                            {phaseModulesDone}/{phase.modules.length} Modules · {phaseCompleted}/{phaseLessons.length} Missions
                          </span>
                          <span className="font-mono font-bold text-ink-primary">{phasePct}%</span>
                        </div>
                        <div className="mission-progress h-2 w-full overflow-hidden rounded-full">
                          <div
                            className={cn(
                              'h-full rounded-full motion-safe:transition-[width] motion-safe:duration-[350ms]',
                              phaseCleared
                                ? 'bg-emerald-500'
                                : 'bg-gradient-to-r from-violet-600 to-blue-500'
                            )}
                            style={{ width: `${phasePct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs font-bold text-violet-700 dark:text-violet-300">
                        <span>{phase.modules.length} Modules</span>
                        <span className="inline-flex items-center gap-1">
                          Open Phase {phase.number} <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* LEVEL 2: Dedicated Phase Detail View */}
      {viewMode === 'journey' && activePhase && (() => {
        const Icon = PHASE_ICONS[activePhaseIndex % PHASE_ICONS.length];
        const phaseXp = activePhase.modules.reduce((sum, m) => sum + moduleBudget(m.number), 0);
        const phaseLessons = activePhase.modules.flatMap((m) => getLessonsForModule(m.id));
        const phaseCompleted = phaseLessons.filter((l) =>
          progress.completedLessonIds.includes(l.id)
        ).length;
        const phaseUnlocked = activePhase.modules.some((m) => canOpen(m));
        const phaseCleared = activePhase.modules.every((m) => completedModuleIds.includes(m.id));
        const phasePct = phaseLessons.length > 0 ? Math.round((phaseCompleted / phaseLessons.length) * 100) : 0;

        return (
          <motion.div
            key={activePhase.id}
            initial={reducedMotion ? false : { opacity: 0.4, y: 12, rotateX: 3 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.32, ease: missionEase }}
            className="space-y-6"
          >
            {/* Navigation Bar: Back to All Phases + Previous/Next Phase */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button size="sm" variant="secondary" onClick={backToAllPhases}>
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to All Phases
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!prevPhase}
                  onClick={() => prevPhase && openPhaseDetail(prevPhase.id)}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous Phase
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!nextPhase}
                  onClick={() => nextPhase && openPhaseDetail(nextPhase.id)}
                >
                  Next Phase
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Phase Summary & Metadata */}
            <Card interaction="spotlight" className="p-6 space-y-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 shadow-sm',
                      phaseCleared
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : phaseUnlocked
                          ? 'border-violet-400 bg-violet-600 text-white mission-node-pulse'
                          : 'border-line-strong bg-surface-subtle text-ink-secondary'
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={activePhase.accentColor} shine>
                        Phase {activePhase.number} • {activePhase.weeksRange}
                      </Badge>
                      <Badge variant="violet">{phaseXp} XP</Badge>
                      <Badge variant={phaseCleared ? 'emerald' : phaseUnlocked ? 'cyan' : 'default'}>
                        {phaseCleared ? 'Phase Completed' : phaseUnlocked ? 'Unlocked' : 'Locked · Inspection Mode'}
                      </Badge>
                    </div>
                    <h2 className="text-2xl font-extrabold text-ink-primary">{activePhase.title}</h2>
                    <p className="text-sm leading-relaxed text-ink-secondary">{activePhase.subtitle}</p>
                  </div>
                </div>
              </div>

              {!phaseUnlocked && (
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-ink-primary">
                  <Lock className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>
                    You are inspecting a locked phase. Complete earlier modules and their Boss Battles in order to unlock these lessons (or enable Preview Mode in development).
                  </span>
                </div>
              )}

              <div className="grid gap-4 rounded-xl border border-line bg-surface-subtle p-4 md:grid-cols-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase text-ink-muted">
                    <span>Phase Progress</span>
                    <span className="font-mono">{phasePct}%</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-ink-primary">
                    {phaseCompleted} / {phaseLessons.length} Missions Cleared
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-card">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 transition-all duration-500"
                      style={{ width: `${phasePct}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-ink-muted">Skills Acquired</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {activePhase.skillsAcquired.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-line bg-surface-card px-2 py-0.5 text-[11px] font-medium text-ink-primary"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold uppercase text-ink-muted">Phase Milestone</div>
                  <div className="mt-1.5 text-xs font-semibold text-ink-primary">
                    {activePhase.projectMilestone}
                  </div>
                </div>
              </div>
            </Card>

            {/* Connected Mission Path for All 5 Modules */}
            <div className="relative pl-6 sm:pl-8 space-y-4">
              {activePhase.modules.map((mod, mIdx) => {
                const unlocked = canOpen(mod);
                const completed = completedModuleIds.includes(mod.id);
                const modLessons = getLessonsForModule(mod.id);
                const modDone = modLessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;
                const isCurrent = mod.id === progress.currentModuleId && unlocked && !completed;
                const isLast = mIdx === activePhase.modules.length - 1;
                const nextMod = activePhase.modules[mIdx + 1];
                const nextUnlocked = nextMod ? canOpen(nextMod) : false;
                const nextLessonToOpen =
                  modLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ??
                  modLessons[0];

                return (
                  <motion.div
                    key={mod.id}
                    initial={reducedMotion ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: reducedMotion ? 0 : mIdx * 0.038, ease: missionEase }}
                    className="relative"
                  >
                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className={cn(
                          'absolute -left-6 sm:-left-8 top-10 bottom-[-22px] w-0.5 translate-x-[15px]',
                          completed && nextUnlocked
                            ? 'bg-gradient-to-b from-emerald-500 to-cyan-400'
                            : isCurrent || unlocked
                              ? 'bg-gradient-to-b from-violet-500/80 to-line-strong'
                              : 'bg-line'
                        )}
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className={cn(
                        'absolute -left-6 sm:-left-8 top-5 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold',
                        completed
                          ? 'border-emerald-400 bg-emerald-600 text-white'
                          : isCurrent
                            ? 'border-violet-400 bg-violet-600 text-white mission-node-pulse'
                            : unlocked
                              ? 'border-cyan-400 bg-cyan-600 text-white'
                              : 'border-line-strong bg-surface-card text-ink-muted'
                      )}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : unlocked ? (
                        <span>{String(mod.number).padStart(2, '0')}</span>
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <Card
                      interaction="tilt"
                      className={cn(
                        'p-5 space-y-4 transition-all',
                        completed
                          ? 'border-emerald-500/40 bg-emerald-500/5'
                          : isCurrent
                            ? 'border-violet-500 shadow-md'
                            : unlocked
                              ? 'border-cyan-500/40'
                              : 'border-line bg-surface-base/80'
                      )}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-300">
                              Module {String(mod.number).padStart(2, '0')} • {moduleBudget(mod.number)} XP
                            </span>
                            <Badge variant={completed ? 'emerald' : isCurrent ? 'violet' : unlocked ? 'cyan' : 'default'}>
                              {completed
                                ? 'Completed'
                                : isCurrent
                                  ? previewEnabled ? 'Preview · Current' : 'Current'
                                  : unlocked
                                    ? previewEnabled ? 'Preview' : 'Unlocked'
                                    : 'Locked'}
                            </Badge>
                            <Badge variant={completed ? 'emerald' : 'amber'}>
                              <Swords className="h-3 w-3" />
                              {completed ? 'Boss Battle Cleared' : 'Boss Battle Assessment'}
                            </Badge>
                          </div>
                          <h3 className="text-lg font-bold text-ink-primary">{mod.title}</h3>
                          <p className="text-xs leading-relaxed text-ink-secondary">{mod.summary}</p>
                        </div>

                        <div className="shrink-0">
                          {unlocked && nextLessonToOpen ? (
                            <Link to={`/learn/${mod.id}/${nextLessonToOpen.id}`}>
                              <Button size="sm" magnetic variant={isCurrent ? 'primary' : 'secondary'}>
                                <Play className="h-3.5 w-3.5" />
                                {completed ? 'Review Module' : modDone > 0 ? 'Resume' : 'Start'}
                              </Button>
                            </Link>
                          ) : (
                            <Badge variant="default">
                              <Lock className="h-3 w-3" />
                              Requires Module {String(mod.number - 1).padStart(2, '0')} Boss Battle
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {mod.topics.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className="rounded-md border border-line bg-surface-subtle px-2 py-0.5 text-[11px] text-ink-secondary"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-3 font-semibold text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5 text-violet-500" />
                            {modDone}/{modLessons.length} Missions
                          </span>
                          <span>{mod.targetLabsCount} Challenges</span>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        );
      })()}

      {/* VIEW 2: Detailed Mission Index (Search & Full Syllabus) */}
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
                      const lessons = getLessonsForModule(mod.id);
                      const unlocked = canOpen(mod);
                      const done = completedModuleIds.includes(mod.id);
                      const isCurrent = mod.id === progress.currentModuleId && unlocked && !done;
                      const completedInMod = lessons.filter((l) =>
                        progress.completedLessonIds.includes(l.id)
                      ).length;

                      return (
                        <Card key={mod.id} interaction="spotlight" className="overflow-hidden">
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={`module-bento-${mod.id}`}
                            onClick={() => setExpandedModuleId(expanded ? '' : mod.id)}
                            className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-surface-subtle/60 transition-colors"
                          >
                            <div className="flex items-start gap-4">
                              <div
                                className={cn(
                                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-extrabold',
                                  done
                                    ? 'bg-emerald-600 text-white'
                                    : isCurrent
                                      ? 'bg-violet-600 text-white mission-node-pulse'
                                      : unlocked
                                        ? 'bg-cyan-600 text-white'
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
                                  <Badge variant="violet">{moduleBudget(mod.number)} XP</Badge>
                                  {mod.contentReadiness === 'complete' && !unlocked ? (
                                    <Badge variant="default"><Lock className="h-3 w-3" /> Locked</Badge>
                                  ) : mod.contentReadiness === 'complete' ? (
                                    <Badge variant={done ? 'emerald' : isCurrent ? 'violet' : 'cyan'}>
                                      <Sparkles className="h-3 w-3" />
                                      {done ? 'Completed' : isCurrent ? 'Current' : previewEnabled ? 'Preview' : 'Unlocked'} ({completedInMod}/{lessons.length} Missions)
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
                                {mod.targetLabsCount} challenges
                              </span>
                              {expanded ? (
                                <ChevronDown className="h-5 w-5 text-ink-muted" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-ink-muted" />
                              )}
                            </div>
                          </button>

                          <BentoPanel open={expanded} id={`module-bento-${mod.id}`}>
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
                                {mod.contentReadiness === 'complete' && unlocked && (
                                  <Link to={`/learn/${mod.id}/${lessons[0]?.id ?? mod.chapters[0]?.lessons[0]?.id}`}>
                                    <Button size="sm">
                                      <Play className="h-3.5 w-3.5" />
                                      Launch Module {String(mod.number).padStart(2, '0')}
                                    </Button>
                                  </Link>
                                )}
                              </div>

                              {lessons.length > 0 && !unlocked ? (
                                <p className="flex items-center gap-2 text-sm text-ink-secondary">
                                  <Lock className="h-4 w-4" /> Complete Module {String(mod.number - 1).padStart(2, '0')} and defeat its Boss Battle to unlock these missions.
                                </p>
                              ) : lessons.length > 0 ? (
                                <div className="space-y-4">
                                  {mod.chapters.map((chap) => (
                                    <div key={chap.id} className="space-y-2">
                                      <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                                        Sector {chap.order}: {chap.title}
                                      </div>
                                      <div className="grid gap-2">
                                        {chap.lessons.map((les) => {
                                          const isDone = progress.completedLessonIds.includes(les.id);
                                          const stagesDone = getCompletedStages(progress, les.id).length;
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
                                                    Mission {les.order}: {les.title}
                                                  </div>
                                                  <div className="mt-0.5 flex items-center gap-3 text-xs text-ink-muted">
                                                    <span className="inline-flex items-center gap-1">
                                                      <Clock className="h-3 w-3" />
                                                      {les.estimatedMinutes} mins
                                                    </span>
                                                    <span>Mission Loop: {stagesDone}/{LEARNING_STAGES_META.length}</span>
                                                  </div>
                                                </div>
                                              </div>
                                              <Button size="sm" variant={isDone ? 'secondary' : 'primary'}>
                                                {isDone ? 'Replay' : 'Deploy'}
                                              </Button>
                                            </Link>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </BentoPanel>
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
      {activePhase?.id === 'phase-6' && (
        <section className="graduation-panel space-y-3" aria-labelledby="phase-career-prep">
          <h2 id="phase-career-prep" className="text-lg font-extrabold">Career preparation checklist</h2>
          <CareerPreparation />
        </section>
      )}
      {(!activePhase || activePhase.id === 'phase-6') && (
        <div className="mission-certificate-wrap">
          <CourseCertificateSection compact />
        </div>
      )}
    </div>
  );
}
