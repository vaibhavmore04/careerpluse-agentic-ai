import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { Activity, ArrowRight, AudioLines, Bot, Brain, Briefcase, CheckCircle2, ChevronLeft, ChevronRight, CircuitBoard, CloudUpload, CodeXml, Cpu, Database, FileSearch, FlaskConical, GraduationCap, Image, Layers, Lock, MessageSquare, Network, Package, PanelsTopLeft, Plug, Rocket, Shield, ShieldCheck, Sparkles, Target, Users, Workflow, Wrench, Zap } from 'lucide-react';
import type { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { getCourseProgress, moduleBudget } from '@content/modules/courseProgress';
import type { StudentProgress } from '@/services/learningStore';
import { usePointerMotion } from '@/components/ui/PremiumMotion';
import { cn } from '@/components/ui/Primitives';
import { phaseCover } from '@/components/ui/CardArtwork';
import './landingJourneyMap.css';

type CoursePhase = (typeof COURSE_MANIFEST.phases)[number];

const FAN_LAYOUT = '(min-width: 720px)';
const MODULE_STICKERS = [
  Brain, CodeXml, MessageSquare, Cpu, Sparkles,
  Layers, FileSearch, Bot, Users, Wrench,
  Workflow, PanelsTopLeft, Database, CircuitBoard, Image,
  Shield, Package, CloudUpload, Activity, Plug,
  Briefcase, Target, Workflow, Bot, Network,
  ShieldCheck, AudioLines, Rocket, FlaskConical, GraduationCap,
];

export function LandingJourneyMap({
  phases, progress, progressScope = 'default',
}: {
  phases: CoursePhase[];
  progress: StudentProgress;
  progressScope?: string | null;
}) {
  const reducedMotion = useReducedMotion();
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTimer = useRef<number>();
  const touchOrigin = useRef<{ x: number; y: number }>();
  const [phaseId, setPhaseId] = useState(phases[0]?.id);
  const [celebration, setCelebration] = useState<string[]>([]);
  const [celebratedCompletions, setCelebratedCompletions] = useState<string[]>([]);
  const pointer = usePointerMotion(true);
  const { unlockedModuleIds, completedModuleIds } = useMemo(() => getCourseProgress(progress), [progress]);
  const unlocked = useMemo(() => new Set(unlockedModuleIds), [unlockedModuleIds]);
  const completed = useMemo(() => new Set(completedModuleIds), [completedModuleIds]);
  const previous = useRef<{ scope: string | null; unlocked: Set<string>; completed: Set<string> }>();
  const phaseStatus = phases.map(phase => {
    const done = phase.modules.filter(module => completed.has(module.id)).length;
    const open = phase.modules.filter(module => unlocked.has(module.id)).length;
    return { done, open, cleared: done === phase.modules.length };
  });

  useEffect(() => {
    const before = previous.current;
    previous.current = { scope: progressScope, unlocked, completed };
    if (!progressScope || before?.scope !== progressScope) {
      setCelebration([]);
      setCelebratedCompletions([]);
      return;
    }
    const advanced = completed.size > before.completed.size &&
      [...before.completed].every(id => completed.has(id));
    if (advanced) {
      const gained = [...unlocked].filter(id => !before.unlocked.has(id));
      setCelebration(gained);
      setCelebratedCompletions([...completed].filter(id => !before.completed.has(id)));
    }
  }, [completed, progressScope, unlocked]);

  useEffect(() => {
    if (!celebratedCompletions.length) return;
    const timer = window.setTimeout(() => {
      setCelebration([]);
      setCelebratedCompletions([]);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [celebratedCompletions]);

  useEffect(() => () => window.clearTimeout(scrollTimer.current), []);

  const selectedIndex = Math.max(0, phases.findIndex(phase => phase.id === phaseId));
  const selected = phases[selectedIndex];

  useEffect(() => {
    const layout = window.matchMedia?.(FAN_LAYOUT);
    if (!layout) return;
    function syncTrack() {
      window.clearTimeout(scrollTimer.current);
      const track = carouselRef.current;
      const card = track?.querySelector<HTMLElement>(`[data-phase-index="${selectedIndex}"]`);
      if (track && card) {
        track.scrollTo?.({ left: layout?.matches ? 0 : card.offsetLeft + (card.offsetWidth - track.clientWidth) / 2 });
      }
    }
    layout.addEventListener('change', syncTrack);
    return () => layout.removeEventListener('change', syncTrack);
  }, [selectedIndex]);

  if (!selected) return null;

  const { done } = phaseStatus[selectedIndex];
  const phaseHref = `/roadmap?phase=${selected.id}`;

  function selectPhase(index: number) {
    const phase = phases[index];
    if (!phase) return;
    window.clearTimeout(scrollTimer.current);
    setPhaseId(phase.id);
    const track = carouselRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-phase-index="${index}"]`);
    if (track && card && !window.matchMedia?.(FAN_LAYOUT).matches) {
      const left = card.offsetLeft + (card.offsetWidth - track.clientWidth) / 2;
      track.scrollTo?.({ left, behavior: reducedMotion ? 'instant' : 'smooth' });
    }
  }

  function settleScroll() {
    if (window.matchMedia?.(FAN_LAYOUT).matches) return;
    window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      const track = carouselRef.current;
      if (!track) return;
      const center = track.scrollLeft + track.clientWidth / 2;
      const nearest = [...track.querySelectorAll<HTMLElement>('[data-phase-index]')].reduce<HTMLElement | undefined>((best, card) => {
        const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        return !best || distance < Math.abs(best.offsetLeft + best.offsetWidth / 2 - center) ? card : best;
      }, undefined);
      if (nearest) setPhaseId(phases[Number(nearest.dataset.phaseIndex)]?.id);
    }, 150);
  }

  function onCarouselKeyDown(event: KeyboardEvent) {
    const next = { ArrowLeft: selectedIndex - 1, ArrowRight: selectedIndex + 1, Home: 0, End: phases.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(phases.length - 1, next));
    carouselRef.current?.querySelector<HTMLButtonElement>(`[data-phase-index="${index}"] button`)?.focus({ preventScroll: true });
    selectPhase(index);
  }

  return (
    <section aria-labelledby="journey-map-heading" className="mx-auto max-w-7xl px-4 sm:px-6" data-landing-reveal="up">
      <div className="phase-journey-arena">
        <header className="phase-journey-header">
          <div className="space-y-2">
            <p className="phase-journey-kicker">6 Phases / 30 Modules / 1,000 XP</p>
            <h2 id="journey-map-heading" className="text-lg font-extrabold tracking-tight text-ink-primary sm:text-2xl">
              Six Progressive Engineering Phases
            </h2>
          </div>
          <Link to="/roadmap" className="phase-journey-link phase-journey-cta">
            Open Full Mission Map <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </header>
        <div {...pointer} data-motion-surface="phase-stage" className="phase-journey-stage">
          <div ref={carouselRef} onScroll={settleScroll} onKeyDown={onCarouselKeyDown}
            onTouchStart={event => {
              const touch = event.touches[0];
              touchOrigin.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
            }}
            onTouchCancel={() => { touchOrigin.current = undefined; }}
            onTouchEnd={event => {
              const origin = touchOrigin.current;
              touchOrigin.current = undefined;
              if (!origin || !window.matchMedia?.(FAN_LAYOUT).matches) return;
              const touch = event.changedTouches[0];
              const deltaX = touch.clientX - origin.x;
              if (Math.abs(deltaX) > Math.max(42, Math.abs(touch.clientY - origin.y) * 1.25)) {
                selectPhase(selectedIndex - Math.sign(deltaX));
              }
            }}
            role="group" aria-label="Phase carousel" className="phase-journey-track">
            {phases.map((phase, index) => {
              const active = index === selectedIndex;
              const status = phaseStatus[index];
              const StatusIcon = status.cleared ? CheckCircle2 : status.open ? Zap : Lock;
              const distance = index - selectedIndex;
              const half = Math.floor(phases.length / 2);
              const offset = (distance + half + phases.length) % phases.length - half;
              return (
                <div key={phase.id} data-phase-index={index} className="phase-journey-slide"
                  style={{ '--fan-offset': offset, '--fan-depth': Math.abs(offset) } as CSSProperties}>
                  <button
                    type="button"
                    onClick={() => selectPhase(index)}
                    aria-pressed={active}
                    className="phase-journey-card"
                  >
                    <img className="phase-journey-cover" src={phaseCover(phase.number)}
                      width={512} height={416} alt="" loading="lazy" decoding="async" draggable={false} />
                    <span className="phase-journey-card-copy">
                      <span className="phase-journey-card-meta">Phase {phase.number} / {phase.weeksRange}</span>
                      <span className="text-base font-extrabold leading-tight">{phase.title}</span>
                      <span className="phase-journey-status"><StatusIcon aria-hidden="true" />
                        {status.cleared ? 'Cleared' : status.open ? 'Available' : 'Locked'}
                        <span aria-hidden="true">&middot;</span>
                        {phase.modules.reduce((sum, module) => sum + moduleBudget(module.number), 0)} XP
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="phase-journey-controls">
          <button type="button" aria-label="Previous phase" onClick={() => selectPhase(selectedIndex - 1)} disabled={!selectedIndex} className="phase-journey-arrow">
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <div className="flex items-center" role="group" aria-label="Phase pagination">
            {phases.map((phase, index) => (
              <button type="button" key={phase.id} aria-label={`Go to phase ${phase.number}`} aria-pressed={index === selectedIndex}
                data-cleared={phaseStatus[index].cleared} onClick={() => selectPhase(index)} className="phase-journey-page"><span /></button>
            ))}
          </div>
          <button type="button" aria-label="Next phase" onClick={() => selectPhase(selectedIndex + 1)} disabled={selectedIndex === phases.length - 1} className="phase-journey-arrow">
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div role="status" aria-live="polite" className={cn(celebratedCompletions.length ? 'phase-journey-celebration' : 'sr-only')}>
          {celebratedCompletions.length > 0 && <><CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            {celebration.length === 1 ? 'New module unlocked!' : celebration.length > 1 ? `${celebration.length} new modules unlocked!` : 'Module completed!'}</>}
        </div>

        <div className="phase-mission">
          <div className="phase-mission-progress">
            <div className="phase-mission-meter">
              <span className="text-xs font-semibold text-ink-secondary">{done}/{selected.modules.length} modules completed</span>
              <div role="progressbar" aria-label="Phase completion" aria-valuenow={done} aria-valuemax={selected.modules.length} className="phase-module-progress">
                {selected.modules.map((module, index) => <span key={index} data-complete={completed.has(module.id)} />)}
              </div>
            </div>
            <Link className="phase-journey-link theme-secondary border border-line-strong bg-surface-elevated text-ink-primary" to={phaseHref}>
              Explore Phase {selected.number}<ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <ol className="phase-module-path" aria-label="Phase modules">
            {selected.modules.map((module, index) => {
              const isComplete = completed.has(module.id);
              const isOpen = unlocked.has(module.id);
              const StatusIcon = isComplete ? CheckCircle2 : isOpen ? Zap : Lock;
              const Sticker = MODULE_STICKERS[module.number - 1] ?? Layers;
              const lesson = isOpen
                ? module.chapters.flatMap(chapter => chapter.lessons).find(item => item.status === 'published')
                : undefined;
              const state = isComplete ? 'complete' : isOpen ? 'open' : 'locked';
              const content = <>
                <span className="phase-sticker" aria-hidden="true"><Sticker /></span>
                <span className="phase-module-title">
                  <span className="phase-module-number">M{String(module.number).padStart(2, '0')}</span>
                  {module.title}
                </span>
                <span className="phase-module-meta">
                  <StatusIcon aria-hidden="true" />
                  <span className="sr-only">{isComplete ? 'Completed' : isOpen ? 'Unlocked' : 'Locked'}, </span>
                  {moduleBudget(module.number)} XP
                </span>
              </>;
              const nodeProps = {
                className: 'phase-module-node',
                'data-state': state,
                'data-celebrate': celebration.includes(module.id) || celebratedCompletions.includes(module.id),
              };
              return (
                <li key={module.id} data-cleared={isComplete} style={{ '--module-index': index } as CSSProperties}>
                  {lesson ? <Link {...nodeProps} to={`/learn/${module.id}/${lesson.id}`}>{content}</Link>
                    : <div {...nodeProps} title={isOpen ? undefined : 'Complete the prerequisites to unlock this module'}>{content}</div>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
