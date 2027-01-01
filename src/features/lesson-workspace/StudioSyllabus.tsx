import { useState } from 'react';
import { StudioModuleIcon } from './StudioAtlas';
import type { CourseManifest } from '@content/schemas/curriculum';
import { canTakeFinal, getCompletedStages, getCourseProgress } from '@content/modules/courseProgress';
import { FINAL_QUIZZES } from '@content/modules/finalAssessments';
import { CheckCircle2, ChevronRight, ChevronsDownUp, Lock, Swords } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StudentProgress } from '@/services/learningStore';
import { ProgressBar } from '@/features/profile/LearningProgressUI';

export function StudioSyllabus({ phases, moduleId, lessonId, progress, preview, bookmarks }: {
  phases: CourseManifest['phases'];
  moduleId: string;
  lessonId: string;
  progress: StudentProgress;
  preview: boolean;
  bookmarks: string[];
}) {
  const { completedModuleIds, unlockedModuleIds } = getCourseProgress(progress);
  const completedMissions = new Set(progress.completedLessonIds);
  const totalModules = phases.reduce((sum, phase) => sum + phase.modules.length, 0);
  const [expandAll, setExpandAll] = useState(false);

  return (
    <aside id="studio-syllabus" className="studio-syllabus">
      <nav aria-label="Learning Studio syllabus" className="space-y-3">
        <div className="space-y-2 border-b border-line pb-3">
          <div className="flex items-center justify-between gap-2">
            <h2>Course syllabus</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExpandAll(prev => !prev)}
                className="studio-syllabus-toggle-all"
                title={expandAll ? 'Collapse to active' : 'Expand all phases'}
                aria-label={expandAll ? 'Collapse to active' : 'Expand all phases'}
              >
                <ChevronsDownUp size={13} aria-hidden="true" />
              </button>
              <span className="studio-syllabus-badge">
                {completedModuleIds.length}/{totalModules}
              </span>
            </div>
          </div>
          <ProgressBar
            label="Course modules cleared"
            value={completedModuleIds.length}
            max={Math.max(1, totalModules)}
          />
        </div>

        <div className="space-y-1.5">
          {phases.map((phase, phaseIdx) => {
            const isActivePhase = phase.modules.some(module => module.id === moduleId);
            const phaseCleared = phase.modules.filter(mod => completedModuleIds.includes(mod.id)).length;
            const phaseUnlocked = phase.modules.some(mod =>
              unlockedModuleIds.includes(mod.id) || (preview && mod.contentReadiness === 'complete')
            );

            return (
              <details
                key={`${phase.id}:${expandAll ? 'all' : 'auto'}`}
                open={expandAll || isActivePhase}
                className="studio-phase-group"
                data-active-phase={isActivePhase}
              >
                <summary className="studio-phase" data-locked={!phaseUnlocked}>
                  <ChevronRight size={14} aria-hidden="true" />
                  <span className="studio-phase-num">P{phaseIdx + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{phase.title.replace(/^Phase \d+:\s*/i, '')}</span>
                  <span className="studio-phase-count">{phaseCleared}/{phase.modules.length}</span>
                </summary>

                <div className="studio-phase-tree">
                  {phase.modules.map(module => {
                    const missions = module.chapters.flatMap(chapter => chapter.lessons);
                    const unlocked = unlockedModuleIds.includes(module.id) || (preview && module.contentReadiness === 'complete');
                    const cleared = completedModuleIds.includes(module.id);
                    const isActiveModule = module.id === moduleId;
                    const bossReady = preview || canTakeFinal(module.id, progress);
                    const boss = FINAL_QUIZZES[`final-${module.id}`];
                    const ModuleIcon = cleared ? CheckCircle2 : unlocked ? ChevronRight : Lock;
                    const missionsDone = missions.filter(mission => completedMissions.has(mission.id)).length;

                    return (
                      <details
                        key={`${module.id}:${expandAll ? 'all' : 'auto'}`}
                        open={expandAll || isActiveModule}
                        className="studio-syllabus-module"
                      >
                        <summary data-current={isActiveModule} data-cleared={cleared} data-locked={!unlocked}>
                          <StudioModuleIcon module={module.number} />
                          <ModuleIcon size={14} aria-hidden="true" className="studio-module-status" />
                          <span className="min-w-0 flex-1">
                            <strong>{String(module.number).padStart(2, '0')}. {module.title}</strong>
                            <small>
                              {missionsDone}/{missions.length} missions
                              {!unlocked && ' · Locked'}
                              {cleared && ' · Cleared'}
                            </small>
                          </span>
                        </summary>
                        <ul>
                          {missions.map(mission => {
                            const done = completedMissions.has(mission.id);
                            const label = (
                              <>
                                {done ? (
                                  <CheckCircle2 size={14} aria-label="Complete" />
                                ) : !unlocked ? (
                                  <Lock size={14} aria-label="Locked" />
                                ) : (
                                  <span aria-hidden="true" className="studio-mission-order">M{mission.order}</span>
                                )}
                                <span>
                                  {mission.title}
                                  <small>
                                    {getCompletedStages(progress, mission.id).length}/5 stages
                                    {bookmarks.includes(mission.id) && ' · Bookmarked'}
                                  </small>
                                </span>
                              </>
                            );
                            return (
                              <li key={mission.id} data-cleared={done}>
                                {unlocked ? (
                                  <Link aria-current={mission.id === lessonId ? 'page' : undefined} to={`/learn/${module.id}/${mission.id}`}>
                                    {label}
                                  </Link>
                                ) : (
                                  <span>{label}</span>
                                )}
                              </li>
                            );
                          })}
                          {boss && (
                            <li data-cleared={cleared}>
                              {unlocked ? (
                                <Link to={`/learn/${module.id}/${boss.lessonId}#module-boss`}>
                                  {cleared ? <CheckCircle2 size={14} aria-hidden="true" /> : bossReady ? <Swords size={14} aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
                                  <span>
                                    Boss Battle
                                    <small>{cleared ? 'Cleared' : bossReady ? 'Ready' : 'See requirements'}</small>
                                  </span>
                                </Link>
                              ) : (
                                <span><Lock size={14} aria-hidden="true" /> Boss Battle (locked)</span>
                              )}
                            </li>
                          )}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
