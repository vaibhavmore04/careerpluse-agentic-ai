import { describe, expect, it } from 'vitest';
import {
  CourseManifestSchema,
  LessonSchema,
  LabSchema,
  QuizSchema,
  QuizAnswerKeySchema,
} from '@content/schemas/curriculum';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import {
  MOD_01_LESSONS,
  MOD_01_LABS,
  MOD_01_QUIZZES,
  MOD_01_ANSWER_KEYS,
} from '@content/modules/mod-01';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { buildLessonStudyPdfBlob } from '@/lib/pdfGenerator';
import { formatBeginnerPythonError } from '@/lib/pythonWorker';

describe('Curriculum, Module 01 & Utilities Integrity', () => {
  it('validates the 6-phase, 30-module course manifest', () => {
    const parsed = CourseManifestSchema.parse(COURSE_MANIFEST);
    expect(parsed.phases).toHaveLength(6);
    const modules = parsed.phases.flatMap((p) => p.modules);
    expect(modules).toHaveLength(30);
    expect(modules.map((m) => m.number)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(modules.every((m) => m.contentReadiness === 'complete')).toBe(true);
  });

  it('validates all 93 five-stage lessons', () => {
    expect(MOD_01_LESSONS).toHaveLength(6);
    expect(AVAILABLE_LESSONS).toHaveLength(93);
    for (const lesson of AVAILABLE_LESSONS) {
      const valid = LessonSchema.parse(lesson);
      expect(Object.keys(valid.stages)).toEqual(['learn', 'explore', 'practice', 'challenge', 'review']);
      expect(valid.glossary.length).toBeGreaterThan(0);
    }
  });

  it('reads legacy lesson documents without dropping or reordering activity blocks', () => {
    const lesson = AVAILABLE_LESSONS[0];
    const { learn, explore, practice, challenge, review } = lesson.stages;
    const legacy = {
      ...lesson,
      stages: {
        discover: learn.slice(0, 1), understand: learn.slice(1),
        watch: explore.slice(0, 1), experiment: explore.slice(1),
        build: practice.slice(0, 1), apply: practice.slice(1),
        evaluate: challenge, reflect: review,
      },
    };
    expect(LessonSchema.parse(legacy)).toEqual(lesson);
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
    for (const lesson of AVAILABLE_LESSONS.slice(1)) {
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
