import {
  CourseManifestSchema,
  LessonSchema,
  LabSchema,
  QuizSchema,
  QuizAnswerKeySchema,
} from '../schemas/curriculum';
import { COURSE_MANIFEST } from '../manifest/courseManifest';
import { activityXP, categoryBudgets, COURSE_XP, moduleBudget } from '../modules/courseProgress';
import { FINAL_ANSWER_KEYS, FINAL_QUIZZES } from '../modules/finalAssessments';
import {
  AVAILABLE_LESSONS,
  AVAILABLE_LABS,
  AVAILABLE_QUIZZES,
  AVAILABLE_ANSWER_KEYS,
} from '../modules/available';

function validateAll(): void {
  CourseManifestSchema.parse(COURSE_MANIFEST);

  const moduleCount = COURSE_MANIFEST.phases.reduce((sum, p) => sum + p.modules.length, 0);
  if (moduleCount !== 30) {
    throw new Error(`Expected 30 modules in manifest, found ${moduleCount}`);
  }

  const manifestLessons = COURSE_MANIFEST.phases.flatMap(phase => phase.modules.flatMap(module =>
    module.chapters.flatMap(chapter => chapter.lessons.map(lesson => `${module.id}:${lesson.id}`))));
  const runtimeLessons = new Set(AVAILABLE_LESSONS.map(lesson => `${lesson.moduleId}:${lesson.id}`));
  if (manifestLessons.length !== 93 || runtimeLessons.size !== 93 || AVAILABLE_LESSONS.length !== 93
    || !manifestLessons.every(id => runtimeLessons.has(id))) {
    throw new Error('Expected 93 unique published lessons matching the manifest');
  }

  for (const lesson of AVAILABLE_LESSONS) {
    LessonSchema.parse(lesson);
    for (const blocks of Object.values(lesson.stages)) {
      if (new Set(blocks.map(block => block.id)).size !== blocks.length) {
        throw new Error('Duplicate content block in a grouped stage: ' + lesson.id);
      }
    }
  }

  for (const lab of Object.values(AVAILABLE_LABS)) {
    LabSchema.parse(lab);
    if (Number(lab.moduleId.slice(4)) >= 6 && lab.xpReward !== activityXP(lab.id)) {
      throw new Error('Lab XP metadata does not match allocation for ' + lab.id);
    }
  }

  for (const quiz of Object.values({ ...AVAILABLE_QUIZZES, ...FINAL_QUIZZES })) {
    QuizSchema.parse(quiz);
    if (Number(quiz.moduleId.slice(4)) >= 6 && quiz.xpReward !== activityXP(quiz.id)) {
      throw new Error('Quiz XP metadata does not match allocation for ' + quiz.id);
    }
    const key = FINAL_ANSWER_KEYS[quiz.id] ?? AVAILABLE_ANSWER_KEYS[quiz.id];
    if (!key) throw new Error(`Missing answer key for ${quiz.id}`);
    QuizAnswerKeySchema.parse(key);
    for (const q of quiz.questions) {
      const ans = key.answers[q.id];
      if (!ans || ans.correctIndex >= q.options.length) {
        throw new Error(`Invalid answer key index for ${quiz.id}.${q.id}`);
      }
    }
  }

  const totalXP = COURSE_MANIFEST.phases.flatMap((phase) => phase.modules).reduce((sum, module) => {
    const budget = moduleBudget(module.number);
    const allocations = categoryBudgets(module.number);
    if (allocations.some((xp) => !Number.isInteger(xp)) || allocations.reduce((total, xp) => total + xp, 0) !== budget) {
      throw new Error(`Invalid category XP allocation for ${module.id}`);
    }
    if (module.contentReadiness === 'complete' && !FINAL_QUIZZES[`final-${module.id}`]) {
      throw new Error(`Missing final assessment for ${module.id}`);
    }
    return sum + budget;
  }, 0);
  if (totalXP !== COURSE_XP) throw new Error(`Expected ${COURSE_XP} course XP, found ${totalXP}`);

  console.log(
    `Validated: 6 phases, ${moduleCount} modules, ${totalXP} XP, ${AVAILABLE_LESSONS.length} published lessons, ${Object.keys(AVAILABLE_LABS).length} labs, ${Object.keys(AVAILABLE_QUIZZES).length} quizzes, ${Object.keys(FINAL_QUIZZES).length} finals.`
  );
}

validateAll();
