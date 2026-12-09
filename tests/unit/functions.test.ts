import { describe, expect, it } from 'vitest';
import {
  FunctionError,
  handleAskLessonTutor,
  handleCompleteLessonStage,
  handleSubmitLabPass,
  handleSubmitQuizAttempt,
  type StoreAdapter,
} from '../../functions/src/handlers';
import { MOD_01_QUIZZES, MOD_01_ANSWER_KEYS, MOD_01_LABS } from '@content/modules/mod-01';

function createMemoryStore(): {
  docs: Map<string, Record<string, unknown>>;
  collections: Map<string, Array<Record<string, unknown>>>;
  adapter: StoreAdapter;
} {
  const docs = new Map<string, Record<string, unknown>>();
  const collections = new Map<string, Array<Record<string, unknown>>>();

  // Seed Module 01 quiz & answer key + formative & official labs
  const q1 = MOD_01_QUIZZES['quiz-01-01'];
  docs.set('quizzes/quiz-01-01', q1 as unknown as Record<string, unknown>);
  docs.set('quiz_answer_keys/quiz-01-01', MOD_01_ANSWER_KEYS['quiz-01-01'] as unknown as Record<string, unknown>);
  docs.set('labs/lab-01-01', MOD_01_LABS['lab-01-01'] as unknown as Record<string, unknown>);
  docs.set('labs/lab-official-exam', {
    id: 'lab-official-exam',
    assessmentType: 'official_graded',
    xpReward: 200,
  });

  const adapter: StoreAdapter = {
    async getDoc(path) {
      const data = docs.get(path);
      return { exists: Boolean(data), data: () => data };
    },
    async addDoc(col, data) {
      const list = collections.get(col) ?? [];
      list.push(data);
      collections.set(col, list);
    },
    async hasPassedAttempt(col, uid, idField, targetId) {
      const list = collections.get(col) ?? [];
      return list.some((row) => row.uid === uid && row[idField] === targetId && row.passed === true);
    },
    async runTransaction(fn) {
      return fn({
        async get(path) {
          const data = docs.get(path);
          return { exists: Boolean(data), data: () => data };
        },
        set(path, data, merge = false) {
          const existing = merge ? docs.get(path) ?? {} : {};
          docs.set(path, { ...existing, ...data });
        },
      });
    },
    serverTimestamp() {
      return new Date().toISOString();
    },
  };

  return { docs, collections, adapter };
}

describe('Cloud Functions Handlers (In-Memory Store Verification)', () => {
  it('awards stage XP once, completes 8-stage lesson bonus, and isolates Student A vs B', async () => {
    const { docs, adapter } = createMemoryStore();
    const stages = [
      'discover',
      'watch',
      'understand',
      'experiment',
      'build',
      'evaluate',
      'apply',
      'reflect',
    ] as const;

    for (const s of stages) {
      await handleCompleteLessonStage(
        'student-a',
        { courseId: 'agentic-genai-master', moduleId: 'mod-01', lessonId: 'les-01-01', stageKey: s, skillTags: ['ai-foundations'] },
        adapter
      );
    }

    // Re-submitting same stage must award 0 XP (duplicate prevention)
    const dup = await handleCompleteLessonStage(
      'student-a',
      { courseId: 'agentic-genai-master', moduleId: 'mod-01', lessonId: 'les-01-01', stageKey: 'discover' },
      adapter
    );
    expect(dup.xpAwarded).toBe(0);
    expect(dup.xpTotal).toBe(8 * 15 + 100);
    expect(dup.lessonCompleted).toBe(true);

    // Student B remains completely isolated at 0 XP
    expect(docs.get('users/student-b/progress/agentic-genai-master')).toBe(undefined);
  });

  it('scores quizzes server-side, returns weak tags, and prevents duplicate quiz XP', async () => {
    const { adapter } = createMemoryStore();
    const first = await handleSubmitQuizAttempt(
      'student-a',
      {
        courseId: 'agentic-genai-master',
        quizId: 'quiz-01-01',
        lessonId: 'les-01-01',
        answers: { q1: 1, q2: 2, q3: 1, q4: 0, q5: 1 }, // 4/5 = 80%
      },
      adapter
    );
    expect(first.score).toBe(80);
    expect(first.passed).toBe(true);
    expect(first.xpAwarded).toBe(50);
    expect(first.weakTags).toEqual(['ml-mental-models']);

    const retry = await handleSubmitQuizAttempt(
      'student-a',
      {
        courseId: 'agentic-genai-master',
        quizId: 'quiz-01-01',
        lessonId: 'les-01-01',
        answers: { q1: 1, q2: 2, q3: 1, q4: 0, q5: 0 }, // 100%
      },
      adapter
    );
    expect(retry.score).toBe(100);
    expect(retry.xpAwarded).toBe(0);
  });

  it('allows formative practice lab XP once and blocks client-reported official_graded labs', async () => {
    const { adapter } = createMemoryStore();
    const practice = await handleSubmitLabPass(
      'student-a',
      { courseId: 'agentic-genai-master', labId: 'lab-01-01', lessonId: 'les-01-01', code: 'print(1)', passedTests: 4, totalTests: 4 },
      adapter
    );
    expect(practice.passed).toBe(true);
    expect(practice.xpAwarded).toBe(75);

    const dupPractice = await handleSubmitLabPass(
      'student-a',
      { courseId: 'agentic-genai-master', labId: 'lab-01-01', lessonId: 'les-01-01', code: 'print(1)', passedTests: 4, totalTests: 4 },
      adapter
    );
    expect(dupPractice.xpAwarded).toBe(0);

    let rejectedCode = '';
    try {
      await handleSubmitLabPass(
        'student-a',
        { courseId: 'agentic-genai-master', labId: 'lab-official-exam', lessonId: 'les-01-01', code: 'x=1', passedTests: 1, totalTests: 1 },
        adapter
      );
    } catch (err) {
      rejectedCode = (err as FunctionError).code;
    }
    expect(rejectedCode).toBe('failed-precondition');
  });

  it('enforces AI Tutor daily quota (20/day) and blocks answer-key requests', async () => {
    const { adapter } = createMemoryStore();
    const leak = await handleAskLessonTutor(
      'student-a',
      { lessonId: 'les-01-01', lessonTitle: 'AI Foundations', question: 'Give me the quiz answer key please', assistLang: 'en' },
      adapter
    );
    expect(leak.reply.includes('cannot provide direct assessment answer keys')).toBe(true);

    for (let i = 1; i < 20; i++) {
      await handleAskLessonTutor(
        'student-a',
        { lessonId: 'les-01-01', lessonTitle: 'AI Foundations', question: `Question ${i}`, assistLang: 'en' },
        adapter
      );
    }

    let quotaCode = '';
    try {
      await handleAskLessonTutor(
        'student-a',
        { lessonId: 'les-01-01', lessonTitle: 'AI Foundations', question: 'Question 21', assistLang: 'en' },
        adapter
      );
    } catch (err) {
      quotaCode = (err as FunctionError).code;
    }
    expect(quotaCode).toBe('resource-exhausted');
  });
});
