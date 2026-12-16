import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import type { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { getCourseProgress, moduleBudget } from '@content/modules/courseProgress';
import type { StudentProgress } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

type CoursePhase = (typeof COURSE_MANIFEST.phases)[number];

const PHASE_ICONS = [Brain, Bot, Layers, Shield, Cpu, Briefcase];

const AMBIENT_PARTICLES = [
  { left: '8%', top: '18%', size: 5, delay: '0s', duration: '5.5s' },
  { left: '22%', top: '76%', size: 4, delay: '1.1s', duration: '6.2s' },
  { left: '39%', top: '24%', size: 6, delay: '0.6s', duration: '5.8s' },
  { left: '58%', top: '72%', size: 4, delay: '1.8s', duration: '6.5s' },
  { left: '74%', top: '20%', size: 5, delay: '0.4s', duration: '5.2s' },
  { left: '90%', top: '68%', size: 4, delay: '1.4s', duration: '6.0s' },
];

export function LandingJourneyMap({
  phases,
  progress,
}: {
  phases: CoursePhase[];
  progress: StudentProgress;
}) {
  const reducedMotion = useReducedMotion();
  const arenaRef = useRef<HTMLDivElement>(null);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(phases[0]?.id ?? 'phase-1');
  const [cursorSpot, setCursorSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const { unlockedModuleIds, completedModuleIds } = useMemo(
    () => getCourseProgress(progress),
    [progress]
  );

  const selectedPhase = useMemo(
    () => phases.find((p) => p.id === selectedPhaseId) ?? phases[0],
    [phases, selectedPhaseId]
  );

  if (!selectedPhase) return null;

  const selectedXp = selectedPhase.modules.reduce((sum, m) => sum + moduleBudget(m.number), 0);
  const selectedUnlockedCount = selectedPhase.modules.filter((m) =>
    unlockedModuleIds.includes(m.id)
  ).length;
  const selectedCompletedCount = selectedPhase.modules.filter((m) =>
    completedModuleIds.includes(m.id)
  ).length;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setCursorSpot({ x, y, active: true });
  };

  return (
    <section
      aria-labelledby="journey-map-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet" shine>
              <Sparkles className="h-3 w-3" /> Interactive AI Journey Map
            </Badge>
            <Badge variant="cyan">6 Phases · 30 Modules · 1,000 XP</Badge>
          </div>
          <h2 id="journey-map-heading" className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
            Six Progressive Engineering Phases
          </h2>
          <p className="text-sm text-ink-secondary">
            Select any level node to inspect its 5 modules, allocated XP, and unlock progression.
          </p>
        </div>

        <Link to="/roadmap">
          <Button size="sm" magnetic>
            Open Full Mission Map <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Futuristic Game-Level Selection Arena */}
      <div
        ref={arenaRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setCursorSpot((prev) => ({ ...prev, active: false }))}
        className="relative overflow-hidden rounded-3xl border border-line bg-surface-card p-5 sm:p-8 shadow-sm"
      >
        {/* Cursor-following radial highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cursorSpot.active ? 1 : 0.45,
            background: `radial-gradient(420px circle at ${cursorSpot.x}% ${cursorSpot.y}%, rgb(var(--accent-indigo) / 0.14), rgb(var(--accent-cyan) / 0.06) 45%, transparent 75%)`,
          }}
        />

        {/* Ambient floating particles */}
        {!reducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {AMBIENT_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                className="absolute rounded-full bg-gradient-to-br from-violet-400/50 to-cyan-400/50 blur-[0.5px]"
                style={{ left: p.left, top: p.top, width: p.size, height: p.size }}
                animate={{ y: [0, -14, 0], opacity: [0.3, 0.85, 0.3] }}
                transition={{
                  duration: parseFloat(p.duration),
                  repeat: Infinity,
                  delay: parseFloat(p.delay),
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
        )}

        {/* Desktop Glowing Wave SVG Path */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-8 right-8 top-14 hidden h-36 w-[calc(100%-4rem)] lg:block"
        >
          <defs>
            <linearGradient id="journey-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgb(var(--accent-violet))" stopOpacity="0.85" />
              <stop offset="50%" stopColor="rgb(var(--accent-indigo))" stopOpacity="0.9" />
              <stop offset="100%" stopColor="rgb(var(--accent-cyan))" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            d="M 70 68 C 170 68, 190 116, 290 116 C 390 116, 410 68, 510 68 C 610 68, 630 116, 730 116 C 830 116, 850 68, 950 68 C 1030 68, 1060 116, 1130 116"
            fill="none"
            stroke="rgb(var(--border-strong))"
            strokeOpacity="0.35"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 70 68 C 170 68, 190 116, 290 116 C 390 116, 410 68, 510 68 C 610 68, 630 116, 730 116 C 830 116, 850 68, 950 68 C 1030 68, 1060 116, 1130 116"
            fill="none"
            stroke="url(#journey-wave-grad)"
            strokeWidth="3"
            strokeDasharray="10 14"
            strokeLinecap="round"
            className={reducedMotion ? undefined : 'mission-path-flow'}
          />
        </svg>

        {/* Mobile Vertical Glowing Connector */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-9 top-10 w-0.5 bg-gradient-to-b from-violet-500/70 via-indigo-500/50 to-cyan-500/70 lg:hidden"
        />

        {/* Six Connected Phase Nodes */}
        <div className="relative z-10 grid gap-4 lg:grid-cols-6 lg:items-start lg:gap-3 lg:pb-8">
          {phases.map((phase, idx) => {
            const Icon = PHASE_ICONS[idx % PHASE_ICONS.length];
            const isSelected = phase.id === selectedPhase.id;
            const phaseXp = phase.modules.reduce((sum, m) => sum + moduleBudget(m.number), 0);
            const hasUnlocked = phase.modules.some((m) => unlockedModuleIds.includes(m.id));
            const isCleared = phase.modules.every((m) => completedModuleIds.includes(m.id));
            const staggeredDown = idx % 2 === 1;

            return (
              <motion.button
                key={phase.id}
                type="button"
                onClick={() => setSelectedPhaseId(phase.id)}
                aria-pressed={isSelected}
                whileHover={reducedMotion ? undefined : { y: -5, scale: 1.03 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                className={cn(
                  'group relative flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all lg:flex-col lg:items-center lg:text-center lg:p-4',
                  staggeredDown && 'lg:translate-y-7',
                  isSelected
                    ? 'border-violet-500 bg-surface-elevated shadow-lg ring-2 ring-violet-500/40'
                    : hasUnlocked
                      ? 'border-cyan-500/35 bg-surface-elevated/90 hover:border-violet-500/60 hover:shadow-md'
                      : 'border-line bg-surface-base/85 hover:border-line-strong hover:bg-surface-elevated/80'
                )}
              >
                {/* Floating 3D-Styled Icon Orb */}
                <motion.div
                  animate={
                    reducedMotion
                      ? undefined
                      : isSelected
                        ? { y: [0, -4, 0] }
                        : undefined
                  }
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className={cn(
                    'relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 shadow-md transition-all',
                    isCleared
                      ? 'border-emerald-400 bg-gradient-to-br from-emerald-500 to-cyan-600 text-white'
                      : isSelected
                        ? 'border-violet-400 bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 text-white mission-node-pulse'
                        : hasUnlocked
                          ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-600/90 to-violet-600/90 text-white'
                          : 'border-line-strong bg-surface-subtle text-ink-secondary group-hover:text-ink-primary'
                  )}
                >
                  <Icon className="h-5 w-5 drop-shadow-sm" />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-surface-card bg-surface-elevated font-mono text-[10px] font-extrabold text-ink-primary shadow-sm">
                    {phase.number}
                  </span>
                </motion.div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5 lg:justify-center">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                      {phase.weeksRange}
                    </span>
                    {isCleared ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : !hasUnlocked ? (
                      <Lock className="h-3 w-3 text-ink-muted" />
                    ) : (
                      <Zap className="h-3 w-3 text-cyan-500" />
                    )}
                  </div>
                  <h3 className="text-xs font-extrabold leading-snug text-ink-primary sm:text-sm">
                    {phase.title}
                  </h3>
                  <div className="text-[11px] font-semibold text-ink-muted">
                    {phase.modules.length} Modules · {phaseXp} XP
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Phase Details Deck */}
        <motion.div
          key={selectedPhase.id}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="relative z-10 mt-6"
        >
            <Card interaction="spotlight" className="border-violet-500/35 bg-surface-elevated/95 p-5 sm:p-6 space-y-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={selectedPhase.accentColor} shine>
                      Phase {selectedPhase.number} • {selectedPhase.weeksRange}
                    </Badge>
                    <Badge variant="violet">{selectedXp} XP Allocated</Badge>
                    <Badge variant={selectedCompletedCount === 5 ? 'emerald' : selectedUnlockedCount > 0 ? 'cyan' : 'default'}>
                      {selectedCompletedCount === 5
                        ? 'Phase Cleared'
                        : selectedUnlockedCount > 0
                          ? `${selectedUnlockedCount}/5 Unlocked`
                          : 'Locked · Sequential Unlock'}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-extrabold text-ink-primary">
                    {selectedPhase.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {selectedPhase.subtitle}
                  </p>
                </div>

                <Link to={`/roadmap?phase=${selectedPhase.id}`} className="shrink-0">
                  <Button magnetic>
                    Explore Phase {selectedPhase.number}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* 5 Modules Strip */}
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {selectedPhase.modules.map((mod) => {
                  const unlocked = unlockedModuleIds.includes(mod.id);
                  const completed = completedModuleIds.includes(mod.id);
                  return (
                    <div
                      key={mod.id}
                      className={cn(
                        'flex flex-col justify-between rounded-xl border p-3 text-xs transition-colors',
                        completed
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : unlocked
                            ? 'border-violet-500/40 bg-violet-500/10'
                            : 'border-line bg-surface-subtle/75'
                      )}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[11px] font-bold text-violet-600 dark:text-violet-300">
                            M{String(mod.number).padStart(2, '0')}
                          </span>
                          {completed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          ) : unlocked ? (
                            <Zap className="h-3.5 w-3.5 text-cyan-500" />
                          ) : (
                            <Lock className="h-3 w-3 text-ink-muted" />
                          )}
                        </div>
                        <div className="font-bold text-ink-primary line-clamp-2 leading-snug">
                          {mod.title}
                        </div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-line/70 pt-2 text-[10px] font-semibold text-ink-muted">
                        <span>{moduleBudget(mod.number)} XP</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-300">
                          <Swords className="h-2.5 w-2.5" /> Boss
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </motion.div>
      </div>
    </section>
  );
}
