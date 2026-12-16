import { COURSE_MANIFEST } from '../manifest/courseManifest';
import { LEARNING_STAGES_META, type LearningStageKey } from '../schemas/curriculum';
import { AVAILABLE_LABS, AVAILABLE_LESSONS, AVAILABLE_QUIZZES } from './available';
import { FINAL_QUIZZES } from './finalAssessments';
import { activityShare, categoryBudgets } from './xpAllocation';

export { categoryBudgets, moduleBudget } from './xpAllocation';

export const COURSE_ID = 'agentic-genai-master';
export const COURSE_XP = 1000;
export const AI_MASTER_BADGE = 'ai-master';
export const PASS_MARK = 70;
export const LEVELS = [
  { name: 'Beginner', xp: 0 },
  { name: 'Explorer', xp: 100 },
  { name: 'Practitioner', xp: 225 },
  { name: 'Builder', xp: 375 },
  { name: 'Specialist', xp: 550 },
  { name: 'Innovator', xp: 750 },
  { name: 'Master', xp: 1000 },
] as const;

const modules = COURSE_MANIFEST.phases.flatMap((phase) => phase.modules);
export const COURSE_MODULE_COUNT = modules.length;
const stages = LEARNING_STAGES_META.map(({ key }) => key);

export function computeLevel(xp: number) {
  return LEVELS.filter((level) => xp >= level.xp).length;
}

export interface CourseEvidence {
  stageProgressMap?: Record<string, LearningStageKey[]>;
  appliedLessonIds?: string[];
  passedQuizIds?: string[];
  passedLabIds?: string[];
}

type Requirement = { id: string; complete: (evidence: CourseEvidence) => boolean };
const stage = (lessonId: string, key: LearningStageKey): Requirement => ({
  id: `${lessonId}:${key}`,
  complete: (data) => Boolean(data.stageProgressMap?.[lessonId]?.includes(key))
    && (key !== 'apply' || Boolean(data.appliedLessonIds?.includes(lessonId))),
});
const quiz = (id: string): Requirement => ({
  id, complete: (data) => Boolean(data.passedQuizIds?.includes(id)),
});
const lab = (id: string): Requirement => ({
  id, complete: (data) => Boolean(data.passedLabIds?.includes(id)),
});

const plans = modules.map(({ id, number }) => {
  const lessons = AVAILABLE_LESSONS.filter((lesson) => lesson.moduleId === id);
  const labs = Object.values(AVAILABLE_LABS).filter((item) => item.moduleId === id);
  const quizzes = Object.values(AVAILABLE_QUIZZES).filter((item) => item.moduleId === id);
  const final = FINAL_QUIZZES[`final-${id}`];
  const mandatory = [
    ...lessons.flatMap((lesson) => stages.map((key) => stage(lesson.id, key))),
    ...labs.map((item) => lab(item.id)),
    ...quizzes.map((item) => quiz(item.id)),
  ];
  const categories = [
    lessons.flatMap((lesson) => [stage(lesson.id, 'discover'), stage(lesson.id, 'understand')]),
    lessons.flatMap((lesson) => [stage(lesson.id, 'watch'), stage(lesson.id, 'experiment')]),
    [...labs.map((item) => lab(item.id)), ...lessons.map((lesson) => stage(lesson.id, 'apply'))],
    quizzes.map((item) => quiz(item.id)),
    final ? [quiz(final.id)] : [],
  ];
  const budget = categoryBudgets(number);
  const awards = categories.flatMap((items, category) => items.map((item, index) => ({
    ...item,
    // Spread whole points across the fixed order, independent of which activity is done first.
    xp: activityShare(budget[category], index, items.length),
  })));
  return { id, number, mandatory, final, awards };
});

export function activityXP(id: string) {
  return plans.flatMap((plan) => plan.awards).find((award) => award.id === id)?.xp ?? 0;
}

export function canTakeFinal(moduleId: string, data: CourseEvidence) {
  const plan = plans.find(({ id }) => id === moduleId);
  return Boolean(plan?.final && plan.mandatory.every((item) => item.complete(data)));
}

export function getCourseProgress(data: CourseEvidence) {
  const unlockedModuleIds: string[] = [];
  const completedModuleIds: string[] = [];
  let xp = 0;
  for (const plan of plans) {
    unlockedModuleIds.push(plan.id);
    const ready = canTakeFinal(plan.id, data);
    xp += plan.awards.reduce((sum, item) => sum + (
      item.complete(data) && (item.id !== plan.final?.id || ready) ? item.xp : 0
    ), 0);
    if (!ready || !plan.final || !data.passedQuizIds?.includes(plan.final.id)) break;
    completedModuleIds.push(plan.id);
  }
  return {
    xp, level: computeLevel(xp), unlockedModuleIds, completedModuleIds,
    courseCompleted: xp === COURSE_XP && completedModuleIds.length === COURSE_MODULE_COUNT,
  };
}

export function isModuleUnlocked(moduleId: string, data: CourseEvidence) {
  return getCourseProgress(data).unlockedModuleIds.includes(moduleId);
}

export function lessonComplete(lessonId: string, data: CourseEvidence) {
  return stages.every((key) => stage(lessonId, key).complete(data))
    && Object.values(AVAILABLE_LABS).filter((item) => item.lessonId === lessonId).every((item) => lab(item.id).complete(data))
    && Object.values(AVAILABLE_QUIZZES).filter((item) => item.lessonId === lessonId).every((item) => quiz(item.id).complete(data));
}

export function getCompletedLessons(data: CourseEvidence) {
  const unlocked = getCourseProgress(data).unlockedModuleIds;
  return AVAILABLE_LESSONS.filter((lesson) => unlocked.includes(lesson.moduleId) && lessonComplete(lesson.id, data))
    .map((lesson) => lesson.id);
}

export function getSkillProgress(data: CourseEvidence) {
  const unlocked = getCourseProgress(data).unlockedModuleIds;
  const skills: Record<string, { done: number; total: number }> = {};
  for (const lesson of AVAILABLE_LESSONS) {
    const requirements = [
      ...stages.map((key) => stage(lesson.id, key)),
      ...Object.values(AVAILABLE_LABS).filter((item) => item.lessonId === lesson.id).map((item) => lab(item.id)),
      ...Object.values(AVAILABLE_QUIZZES).filter((item) => item.lessonId === lesson.id).map((item) => quiz(item.id)),
    ];
    const done = unlocked.includes(lesson.moduleId) ? requirements.filter((item) => item.complete(data)).length : 0;
    for (const tag of new Set(lesson.skillTags)) {
      const skill = skills[tag] ??= { done: 0, total: 0 };
      skill.done += done;
      skill.total += requirements.length;
    }
  }
  return Object.fromEntries(Object.entries(skills).map(([tag, { done, total }]) => [tag, Math.round(100 * done / total)]));
}

export function validApplySubmission(lessonId: string, submission?: { responseText?: string; checkedCriteria?: string[] }) {
  const task = AVAILABLE_LESSONS.find((lesson) => lesson.id === lessonId)?.stages.apply
    .find((block) => block.type === 'project_task');
  return Boolean(task && typeof submission?.responseText === 'string' && submission.responseText.trim().length >= 25
    && Array.isArray(submission.checkedCriteria) && submission.checkedCriteria.some((criterion) => task.checklist.includes(criterion)));
}
