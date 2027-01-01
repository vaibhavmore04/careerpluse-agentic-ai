import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Lock,
  Play,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import type { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { COURSE_XP, getCourseProgress, moduleBudget } from '@content/modules/courseProgress';
import type { StudentProgress } from '@/services/learningStore';
import { getLessonsForModule } from '@/services/contentService';
import { Badge, Button, cn } from '@/components/ui/Primitives';
import { FloatingWorldBackdrop, MasteryTowerArt, PlayerAvatarArt } from './OdysseyWorlds';
import './odysseyMap.css';

type CoursePhase = (typeof COURSE_MANIFEST.phases)[number];

const WORLD_NAMES = [
  'Neural Archipelago',
  'Agentic Skyport',
  'Vector Valley',
  'Cloud Foundry',
  'Enterprise Nexus',
  'Mastery Summit',
] as const;

// Staggered vertical offsets so the 5 checkpoints on each island form a winding trail
const TRAIL_OFFSETS = ['translate-y-2', '-translate-y-2', 'translate-y-1', '-translate-y-3', 'translate-y-0'];

export function AIOdysseyMap({
  phases,
  progress,
  previewEnabled = false,
  mode = 'landing',
  onStartModule01,
}: {
  phases: CoursePhase[];
  progress: StudentProgress;
  previewEnabled?: boolean;
  mode?: 'landing' | 'roadmap';
  onStartModule01?: () => void;
}) {
  const { xp, unlockedModuleIds, completedModuleIds, courseCompleted } = useMemo(
    () => getCourseProgress(progress),
    [progress]
  );

  const unlockedSet = useMemo(() => new Set(unlockedModuleIds), [unlockedModuleIds]);
  const completedSet = useMemo(() => new Set(completedModuleIds), [completedModuleIds]);
  const allModules = useMemo(() => phases.flatMap((p) => p.modules), [phases]);

  const avatarModuleId =
    allModules.find((m) => m.id === progress.currentModuleId && unlockedSet.has(m.id))?.id ??
    unlockedModuleIds[unlockedModuleIds.length - 1] ??
    'mod-01';

  const [selectedTarget, setSelectedTarget] = useState<string>(avatarModuleId);

  const selectedModule = allModules.find((m) => m.id === selectedTarget) ?? null;
  const isTowerSelected = selectedTarget === 'mastery-tower';

  const canOpenModule = (mod: CoursePhase['modules'][number]) =>
    mod.contentReadiness === 'complete' && (previewEnabled || unlockedSet.has(mod.id));

  return (
    <div className="odyssey-canvas p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Odyssey Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="violet" shine>
              <Compass className="h-3.5 w-3.5" />
              AI Odyssey · 6 Floating Worlds
            </Badge>
            <Badge variant="emerald">
              {completedModuleIds.length}/30 Boss Battles Cleared
            </Badge>
            <Badge variant="amber">
              {xp.toLocaleString()} / {COURSE_XP.toLocaleString()} XP
            </Badge>
          </div>
          <h3 className="text-xl font-extrabold tracking-tight text-ink-primary sm:text-2xl">
            AI Odyssey Adventure Map
          </h3>
          <p className="max-w-2xl text-xs text-ink-secondary sm:text-sm">
            Guide your explorer avatar across six floating worlds, clear Boss Battles to power the energy bridges, and ascend the Final Mastery Tower.
          </p>
        </div>

        {mode === 'landing' && (
          <Link to="/roadmap?view=odyssey">
            <Button variant="secondary" size="sm">
              Open Full Odyssey in Mission Map
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )}
      </div>

      {/* Panoramic Floating Worlds + Connected Bridges */}
      <div className="relative">
        {/* Background sweeping energy bridge on desktop */}
        <svg
          viewBox="0 0 1200 520"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          aria-hidden="true"
        >
          <path
            d="M 190 120 C 360 40, 440 200, 600 120 S 840 40, 1010 120 C 1120 180, 1120 340, 1010 390 C 840 460, 760 320, 600 390 S 360 460, 190 390"
            fill="none"
            stroke="var(--odyssey-bridge)"
            strokeOpacity="0.32"
            strokeWidth="4"
            className="odyssey-bridge-pulse"
          />
        </svg>

        <div className="relative z-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {phases.map((phase, pIdx) => {
            const worldName = WORLD_NAMES[pIdx] ?? phase.title;
            const phaseCompletedCount = phase.modules.filter((m) => completedSet.has(m.id)).length;
            const phaseUnlocked = phase.modules.some((m) => canOpenModule(m) || unlockedSet.has(m.id));
            const phaseCleared = phaseCompletedCount === phase.modules.length;
            const phaseXp = phase.modules.reduce((sum, m) => sum + moduleBudget(m.number), 0);

            return (
              <div
                key={phase.id}
                data-accent={phase.accentColor}
                data-unlocked={phaseUnlocked}
                data-cleared={phaseCleared}
                className={cn(
                  'odyssey-island',
                  pIdx % 2 === 0 ? 'odyssey-float-a' : 'odyssey-float-b'
                )}
              >
                {/* Floating World Pill */}
                <div className="odyssey-island-label mb-1">
                  <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                    W{phase.number}
                  </span>
                  <span className="text-xs font-extrabold text-ink-primary">{worldName}</span>
                  <span className="font-mono text-[10px] font-bold text-ink-secondary">
                    {phaseXp} XP
                  </span>
                </div>

                {/* Illustrated Floating Landmass */}
                <FloatingWorldBackdrop phaseNumber={phase.number} />

                {/* Winding Checkpoint Trail (5 Modules + Boss Gate) */}
                <div className="relative -mt-5 flex w-full items-center justify-between px-2">
                  {/* Connecting local bridge */}
                  <svg
                    viewBox="0 0 260 36"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute left-5 right-5 top-2 h-8 w-[calc(100%-2.5rem)]"
                    aria-hidden="true"
                  >
                    <path
                      d="M 5 22 Q 45 4, 90 18 T 175 14 T 255 20"
                      fill="none"
                      stroke={phaseCleared ? 'var(--odyssey-bridge-done)' : 'var(--odyssey-bridge)'}
                      strokeOpacity={phaseUnlocked ? 0.72 : 0.28}
                      strokeWidth="3"
                      className={phaseUnlocked && !phaseCleared ? 'odyssey-bridge-pulse' : undefined}
                    />
                  </svg>

                  {phase.modules.map((mod, mIdx) => {
                    const isCompleted = completedSet.has(mod.id);
                    const isUnlocked = canOpenModule(mod) || unlockedSet.has(mod.id);
                    const isCurrent = mod.id === avatarModuleId && isUnlocked && !isCompleted;
                    const isBossGate = mIdx === phase.modules.length - 1;
                    const showAvatar = mod.id === avatarModuleId;
                    const state = isCompleted
                      ? 'completed'
                      : isCurrent
                        ? 'current'
                        : isUnlocked
                          ? 'unlocked'
                          : 'locked';

                    return (
                      <div key={mod.id} className={cn('relative z-10 flex flex-col items-center', TRAIL_OFFSETS[mIdx])}>
                        {showAvatar && (
                          <div className="odyssey-avatar odyssey-avatar-bob" title="Your Explorer Avatar">
                            <PlayerAvatarArt />
                          </div>
                        )}
                        <button
                          type="button"
                          data-state={state}
                          data-selected={selectedTarget === mod.id}
                          data-boss={isBossGate}
                          onClick={() => setSelectedTarget(mod.id)}
                          aria-label={`Module ${String(mod.number).padStart(2, '0')}: ${mod.title} (${state})`}
                          className="odyssey-node focus:outline-none"
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : isBossGate ? (
                            <Swords className={cn('h-4 w-4', isUnlocked ? 'text-amber-500' : 'text-ink-muted')} />
                          ) : isUnlocked ? (
                            <Zap className="h-4 w-4 text-blue-600 dark:text-amber-300" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-ink-muted" />
                          )}
                        </button>
                        <span className="mt-1 rounded-full bg-surface-card/85 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-ink-primary">
                          M{String(mod.number).padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* World Subtitle */}
                <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-ink-secondary">
                  <span>{phase.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{phaseCompletedCount}/{phase.modules.length}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Mastery Tower */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setSelectedTarget('mastery-tower')}
          className={cn(
            'odyssey-tower-glow flex items-center gap-4 rounded-full border border-amber-500/45 bg-surface-card/90 px-6 py-3 text-left shadow-md transition-transform hover:scale-[1.01] focus:outline-none focus:ring-2 focus:ring-amber-500/50',
            isTowerSelected && 'ring-2 ring-amber-500'
          )}
        >
          <MasteryTowerArt complete={courseCompleted} />
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Final Mastery Tower
              </span>
              <Badge variant={courseCompleted ? 'emerald' : 'amber'}>
                {courseCompleted ? 'AI Master Unlocked' : `${xp} / ${COURSE_XP} XP`}
              </Badge>
            </div>
            <div className="text-sm font-extrabold text-ink-primary">
              1,000 XP · AI Master Badge · Verified Certificate
            </div>
          </div>
        </button>
      </div>

      {/* Floating Mission HUD Inspector */}
      {isTowerSelected ? (
        <div className="odyssey-hud p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber">
                <Trophy className="h-3.5 w-3.5" />
                Final Mastery Tower
              </Badge>
              <Badge variant={courseCompleted ? 'emerald' : 'default'}>
                {completedModuleIds.length}/30 Modules Cleared
              </Badge>
            </div>
            <h4 className="text-base font-extrabold text-ink-primary">
              Ascend the Final Mastery Tower at 1,000 XP
            </h4>
            <p className="text-xs text-ink-secondary">
              Clear all 30 modules and their Boss Battles sequentially to unlock the AI Master Badge and your verifiable completion certificate.
            </p>
          </div>
          <Link to={courseCompleted ? '/profile' : '/roadmap?phase=phase-1'} className="shrink-0">
            <Button size="sm" variant="primary">
              <Award className="h-3.5 w-3.5" />
              {courseCompleted ? 'Claim AI Master Badge' : 'Inspect Phase 1'}
            </Button>
          </Link>
        </div>
      ) : selectedModule ? (() => {
        const modLessons = getLessonsForModule(selectedModule.id);
        const isCompleted = completedSet.has(selectedModule.id);
        const isUnlocked = canOpenModule(selectedModule);
        const modDone = modLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
        const nextLesson =
          modLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ?? modLessons[0];

        return (
          <div className="odyssey-hud p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="violet">
                  Module {String(selectedModule.number).padStart(2, '0')} · {moduleBudget(selectedModule.number)} XP
                </Badge>
                <Badge variant={isCompleted ? 'emerald' : isUnlocked ? 'cyan' : 'default'}>
                  {isCompleted ? 'Cleared' : isUnlocked ? (previewEnabled ? 'Preview' : 'Unlocked') : 'Locked'}
                </Badge>
                <Badge variant={isCompleted ? 'emerald' : 'amber'}>
                  <Swords className="h-3 w-3" />
                  {isCompleted ? 'Boss Battle Defeated' : 'Boss Battle Gate'}
                </Badge>
              </div>
              <h4 className="text-base font-extrabold text-ink-primary">{selectedModule.title}</h4>
              <p className="text-xs leading-relaxed text-ink-secondary">{selectedModule.summary}</p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-ink-muted">
                <span>{modDone}/{modLessons.length} Missions Done</span>
                <span>{selectedModule.targetLabsCount} Coding Challenges</span>
              </div>
            </div>

            <div className="shrink-0">
              {isUnlocked && nextLesson ? (
                selectedModule.id === 'mod-01' && !progress.enrolled && onStartModule01 ? (
                  <Button size="sm" variant="ink" magnetic onClick={onStartModule01}>
                    <Play className="h-3.5 w-3.5" />
                    Start Learning
                  </Button>
                ) : (
                  <Link to={`/learn/${selectedModule.id}/${nextLesson.id}`}>
                    <Button size="sm" variant="primary" magnetic>
                      <Sparkles className="h-3.5 w-3.5" />
                      {isCompleted ? 'Review Module' : modDone > 0 ? 'Resume Mission' : 'Launch Mission'}
                    </Button>
                  </Link>
                )
              ) : (
                <Badge variant="default">
                  <Lock className="h-3 w-3" />
                  Complete Module {String(selectedModule.number - 1).padStart(2, '0')} Boss Battle
                </Badge>
              )}
            </div>
          </div>
        );
      })() : null}
    </div>
  );
}
