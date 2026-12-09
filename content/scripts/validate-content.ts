import {
  CourseManifestSchema,
  LessonSchema,
  LabSchema,
  QuizSchema,
  QuizAnswerKeySchema,
  VideoProductionPackageSchema,
} from '../schemas/curriculum';
import { COURSE_MANIFEST } from '../manifest/courseManifest';
import {
  AVAILABLE_LESSONS,
  AVAILABLE_LABS,
  AVAILABLE_QUIZZES,
  AVAILABLE_ANSWER_KEYS,
  AVAILABLE_VIDEO_PACKAGES,
} from '../modules/available';

function validateAll(): void {
  CourseManifestSchema.parse(COURSE_MANIFEST);

  const moduleCount = COURSE_MANIFEST.phases.reduce((sum, p) => sum + p.modules.length, 0);
  if (moduleCount !== 30) {
    throw new Error(`Expected 30 modules in manifest, found ${moduleCount}`);
  }

  for (const pkg of Object.values(AVAILABLE_VIDEO_PACKAGES)) {
    VideoProductionPackageSchema.parse(pkg);
  }

  for (const lesson of AVAILABLE_LESSONS) {
    LessonSchema.parse(lesson);
    for (const block of lesson.stages.watch) {
      if (block.type === 'video' && block.productionPackageId) {
        if (!AVAILABLE_VIDEO_PACKAGES[block.productionPackageId]) {
          throw new Error(`Missing video production package ${block.productionPackageId}`);
        }
      }
    }
  }

  for (const lab of Object.values(AVAILABLE_LABS)) {
    LabSchema.parse(lab);
  }

  for (const quiz of Object.values(AVAILABLE_QUIZZES)) {
    QuizSchema.parse(quiz);
    const key = AVAILABLE_ANSWER_KEYS[quiz.id];
    if (!key) throw new Error(`Missing answer key for ${quiz.id}`);
    QuizAnswerKeySchema.parse(key);
    for (const q of quiz.questions) {
      const ans = key.answers[q.id];
      if (!ans || ans.correctIndex >= q.options.length) {
        throw new Error(`Invalid answer key index for ${quiz.id}.${q.id}`);
      }
    }
  }

  console.log(
    `Validated: 6 phases, ${moduleCount} modules, ${AVAILABLE_LESSONS.length} published lessons, ${Object.keys(AVAILABLE_LABS).length} labs, ${Object.keys(AVAILABLE_QUIZZES).length} quizzes, ${Object.keys(AVAILABLE_VIDEO_PACKAGES).length} video production packages.`
  );
}

validateAll();
