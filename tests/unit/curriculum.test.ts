import { describe, expect, it } from 'vitest';
import {
  CourseManifestSchema,
  LessonSchema,
  LabSchema,
  QuizSchema,
  QuizAnswerKeySchema,
  VideoProductionPackageSchema,
} from '@content/schemas/curriculum';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import {
  MOD_01_LESSONS,
  MOD_01_LABS,
  MOD_01_QUIZZES,
  MOD_01_ANSWER_KEYS,
  MOD_01_VIDEO_PACKAGES,
} from '@content/modules/mod-01';
import { MOD_02_LESSONS } from '@content/modules/mod-02';
import { buildLessonStudyPdfBlob } from '@/lib/pdfGenerator';
import { formatBeginnerPythonError } from '@/lib/pythonWorker';

describe('Curriculum, Module 01 & Utilities Integrity', () => {
  it('validates the 6-phase, 30-module course manifest', () => {
    const parsed = CourseManifestSchema.parse(COURSE_MANIFEST);
    expect(parsed.phases).toHaveLength(6);
    const modules = parsed.phases.flatMap((p) => p.modules);
    expect(modules).toHaveLength(30);
    expect(modules.map((m) => m.number)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(modules.slice(0, 2).every((m) => m.contentReadiness === 'complete')).toBe(true);
    expect(modules.slice(2).every((m) => m.contentReadiness === 'planned')).toBe(true);
  });

  it('validates all 6 Module 01 lessons cover the 8-stage loop and verified video packages', () => {
    expect(MOD_01_LESSONS).toHaveLength(6);
    for (const lesson of MOD_01_LESSONS) {
      const valid = LessonSchema.parse(lesson);
      expect(Object.keys(valid.stages)).toHaveLength(8);
      expect(valid.glossary.length).toBeGreaterThan(1);
      for (const b of valid.stages.watch) {
        if (b.type === 'video' && b.productionPackageId) {
          VideoProductionPackageSchema.parse(MOD_01_VIDEO_PACKAGES[b.productionPackageId]);
        }
      }
    }
  });

  it('validates all Module 01 labs and 5-question quizzes', () => {
    expect(Object.keys(MOD_01_LABS)).toHaveLength(6);
    for (const lab of Object.values(MOD_01_LABS)) {
      const parsedLab = LabSchema.parse(lab);
      expect(parsedLab.publicTests.length).toBeGreaterThan(1);
      expect(parsedLab.starterCodeGuide.length).toBeGreaterThan(0);
    }

    expect(Object.keys(MOD_01_QUIZZES)).toHaveLength(6);
    for (const quiz of Object.values(MOD_01_QUIZZES)) {
      QuizSchema.parse(quiz);
      expect(quiz.questions.length).toBeGreaterThan(4);
      const key = QuizAnswerKeySchema.parse(MOD_01_ANSWER_KEYS[quiz.id]);
      for (const q of quiz.questions) {
        expect(key.answers[q.id].correctIndex).toBeLessThan(q.options.length);
      }
    }
  });

  it('generates a valid PDF 1.4 Blob for Module 01 Lesson 1', async () => {
    const blob = buildLessonStudyPdfBlob(MOD_01_LESSONS[0]);
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(500);
    for (const lesson of MOD_02_LESSONS) {
      const pythonNotes = buildLessonStudyPdfBlob(lesson);
      expect(pythonNotes.type).toBe('application/pdf');
      expect(pythonNotes.size).toBeGreaterThan(500);
    }
  });

  it('formats beginner Python errors clearly', () => {
    const msg = formatBeginnerPythonError('IndentationError: expected an indented block');
    expect(msg.includes('4 spaces')).toBe(true);
  });
});
