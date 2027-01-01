/**
 * Firebase Firestore Security Rules Emulator Test Suite
 * Requires Firestore Emulator running on 127.0.0.1:8080 (Java JDK 21+ & Firebase CLI).
 * Run with: `firebase emulators:exec --only firestore "npx vitest run tests/rules/firestore.rules.test.ts"`
 */
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, runTransaction, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { activityXP, getCompletedStages, getCourseProgress } from '@content/modules/courseProgress';
import { FINAL_ANSWER_KEYS, FINAL_QUIZZES } from '@content/modules/finalAssessments';
import { gradeQuiz, markStage, recordQuiz, type ActivityProgress } from '@content/modules/progressActions';
import { LessonActivityKeySchema } from '@content/schemas/curriculum';

const PROJECT_ID = 'careerpluse-agentic-ai-dev';
let testEnv: RulesTestEnvironment;

describe('Firestore Security Rules (Emulator Suite)', () => {
  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        host: '127.0.0.1',
        port: 8080,
        rules: readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'lessons/les-01-01'), { status: 'published', title: 'Lesson 1' });
      await setDoc(doc(db, 'lessons/les-draft'), { status: 'draft', title: 'Hidden Draft' });
      await setDoc(doc(db, 'quiz_answer_keys/quiz-01-01'), { answers: { q1: { correctIndex: 1 } } });
      await setDoc(doc(db, 'lab_solutions_private/lab-01-01'), { referenceSolution: 'secret' });
      await setDoc(doc(db, 'video_packages/vid-pkg-01-01'), { status: 'published' });
      await setDoc(doc(db, 'media_catalog/agentic-genai-master'), { status: 'published' });
      await setDoc(doc(db, 'users/studentA/progress/agentic-genai-master'), { xpTotal: 150 });
      await setDoc(doc(db, 'users/studentB/notes/les-01-01'), {
        lessonId: 'les-01-01',
        content: 'Student B private note',
        bookmarks: [],
        updatedAt: Timestamp.now(),
      });
    });
  });

  afterAll(async () => {
    await testEnv?.cleanup();
  });

  it('isolates self-reported practice progress without granting verified writes', async () => {
    const path = 'users/studentA/practice_progress/agentic-genai-master';
    const owner = testEnv.authenticatedContext('studentA').firestore();
    const other = testEnv.authenticatedContext('studentB').firestore();
    const guest = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(setDoc(doc(owner, path), { xpTotal: 15, weeklyGoalLessons: 3, passedQuizIds: [], appliedLessonIds: ['les-01-01'] }));
    await assertSucceeds(getDoc(doc(owner, path)));
    await assertFails(getDoc(doc(other, path)));
    await assertFails(getDoc(doc(guest, path)));
    await assertFails(updateDoc(doc(other, path), { xpTotal: 200 }));
    await assertFails(updateDoc(doc(owner, path), { verifiedByFirebase: true }));
    await assertFails(updateDoc(doc(owner, path), { xpTotal: 1001 }));
    await assertFails(setDoc(doc(owner, 'users/studentA/progress/agentic-genai-master'), { xpTotal: 200 }));
  });

  it('allows a student to set their own timezone, not another student’s', async () => {
    const owner = testEnv.authenticatedContext('studentA').firestore();
    const other = testEnv.authenticatedContext('studentB').firestore();
    const path = 'users/studentA';
    await assertSucceeds(setDoc(doc(owner, path), {
      displayName: 'Student A', email: 'a@example.com', role: 'student', preferredAssistLang: 'en',
      createdAt: Timestamp.now(), lastActiveAt: Timestamp.now(), timeZone: 'Asia/Kolkata',
    }));
    await assertSucceeds(updateDoc(doc(owner, path), { timeZone: 'America/Los_Angeles' }));
    await assertFails(updateDoc(doc(other, path), { timeZone: 'UTC' }));
    await assertFails(updateDoc(doc(owner, path), { timeZone: 'not a timezone' }));
  });

  it('blocks certificate forgery and public enumeration while allowing individual verification', async () => {
    const owner = testEnv.authenticatedContext('studentA').firestore();
    const guest = testEnv.unauthenticatedContext().firestore();
    const practice = doc(owner, 'users/studentA/practice_progress/agentic-genai-master');
    const id = 'CP-AIM-ABCDEF0123';
    const collectionName = 'certificate_verifications';
    const approval = doc(owner, 'users/studentA/certificate_approvals/agentic-genai-master');
    await assertFails(setDoc(approval, { approved: true }));
    await assertSucceeds(setDoc(practice, { xpTotal: 1000, activityDays: [] }));
    await assertFails(updateDoc(practice, { certificate: { uid: 'studentA', xpEarned: 1000 } }));
    await assertFails(updateDoc(practice, { activityDays: Array.from({ length: 29 }, () => ({ count: 1 })) }));
    await assertFails(setDoc(doc(owner, collectionName, id), { status: 'valid' }));
    await testEnv.withSecurityRulesDisabled(async ctx => {
      await setDoc(doc(ctx.firestore(), collectionName, id), { status: 'valid', studentName: 'Ada Lovelace' });
      await setDoc(doc(ctx.firestore(), 'certificates', id), { uid: 'studentA' });
    });
    await assertSucceeds(getDoc(doc(guest, collectionName, id)));
    await assertFails(getDocs(collection(guest, collectionName)));
    await assertFails(updateDoc(doc(owner, collectionName, id), { status: 'revoked' }));
    await assertFails(getDoc(doc(guest, 'certificates', id)));
  });

  it('syncs grouped completion across clients without paying again for legacy evidence', async () => {
    const path = 'users/studentA/practice_progress/agentic-genai-master';
    const lessonId = 'les-01-01';
    const first = testEnv.authenticatedContext('studentA').firestore();
    const second = testEnv.authenticatedContext('studentA').firestore();
    await setDoc(doc(first, path), {
      stageProgressMap: { [lessonId]: ['watch'] },
      earnedBadges: ['first-lesson-loop'],
      xpTotal: activityXP(`${lessonId}:watch`),
    });

    const submit = (db: typeof first) => runTransaction(db, async tx => {
      const ref = doc(db, path);
      const evidence = (await tx.get(ref)).data() as ActivityProgress;
      const { next, xpAwarded } = markStage(evidence, lessonId, 'mod-01', 'explore', false, false);
      if (Object.keys(next).length) tx.set(ref, next, { merge: true });
      return xpAwarded;
    });
    const awards = await Promise.all([submit(first), submit(second)]);
    expect(awards.sort()).toEqual([0, activityXP(`${lessonId}:experiment`)]);
    const synced = (await getDoc(doc(second, path))).data()!;
    expect(getCompletedStages(synced, lessonId)).toEqual(['explore']);
    expect(synced.earnedBadges).toEqual(['first-lesson-loop']);
    expect(synced.xpTotal).toBe(activityXP(`${lessonId}:watch`) + activityXP(`${lessonId}:experiment`));
  });

  it('syncs the Module 30 final across clients and awards its XP once under concurrent submissions', async () => {
    const path = 'users/studentA/practice_progress/agentic-genai-master';
    const first = testEnv.authenticatedContext('studentA').firestore();
    const second = testEnv.authenticatedContext('studentA').firestore();
    const lessonIds = AVAILABLE_LESSONS.map(({ id }) => id);
    const stageKeys = LessonActivityKeySchema.options;
    const final = FINAL_QUIZZES['final-mod-30'];
    const key = FINAL_ANSWER_KEYS[final.id];
    const answers = Object.fromEntries(Object.entries(key.answers).map(([id, answer]) => [id, answer.correctIndex]));
    const grade = gradeQuiz(final, key, answers);
    await setDoc(doc(first, path), {
      xpTotal: 990,
      stageProgressMap: Object.fromEntries(lessonIds.map((id) => [id, stageKeys])),
      appliedLessonIds: lessonIds,
      passedLabIds: lessonIds.map((id) => 'lab-' + id.slice(4)),
      passedQuizIds: [
        ...lessonIds.map((id) => 'quiz-' + id.slice(4)),
        ...Object.keys(FINAL_QUIZZES).filter((id) => id !== final.id),
      ],
    });

    const submit = (db: typeof first) => runTransaction(db, async (transaction) => {
      const ref = doc(db, path);
      const current = (await transaction.get(ref)).data() as ActivityProgress;
      const { next, result } = recordQuiz(current, final.lessonId, final, grade, false);
      transaction.set(ref, next, { merge: true });
      return result.xpAwarded;
    });
    const awards = await Promise.all([submit(first), submit(second)]);
    expect(awards.sort()).toEqual([0, 10]);
    const synced = (await getDoc(doc(second, path))).data()!;
    expect(synced.xpTotal).toBe(1000);
    const course = getCourseProgress(synced);
    expect(course.completedModuleIds).toHaveLength(30);
    expect(course.courseCompleted).toBe(true);
  });

  it('allows published curriculum reads and blocks drafts & protected answer keys', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'lessons/les-01-01')));
    await assertSucceeds(getDoc(doc(anonDb, 'video_packages/vid-pkg-01-01')));
    await assertSucceeds(getDoc(doc(anonDb, 'media_catalog/agentic-genai-master')));
    await assertFails(getDoc(doc(anonDb, 'lessons/les-draft')));
    await assertFails(getDoc(doc(anonDb, 'quiz_answer_keys/quiz-01-01')));
    await assertFails(getDoc(doc(anonDb, 'lab_solutions_private/lab-01-01')));
  });

  it('enforces strict student isolation and blocks role escalation & XP tampering', async () => {
    const dbA = testEnv.authenticatedContext('studentA').firestore();

    // Valid studentA registration
    await assertSucceeds(
      setDoc(doc(dbA, 'users/studentA'), {
        displayName: 'Student A',
        email: 'a@careerpluse.in',
        role: 'student',
        preferredAssistLang: 'en',
        createdAt: Timestamp.now(),
        lastActiveAt: Timestamp.now(),
      })
    );

    // Role escalation denied
    await assertFails(updateDoc(doc(dbA, 'users/studentA'), { role: 'admin' }));

    // Server-only XP write denied
    await assertFails(
      setDoc(doc(dbA, 'users/studentA/progress/agentic-genai-master'), { xpTotal: 99999 })
    );

    // Cross-user isolation: Student A cannot read or overwrite Student B notes
    await assertFails(getDoc(doc(dbA, 'users/studentB/notes/les-01-01')));
    await assertFails(
      setDoc(doc(dbA, 'users/studentB/notes/les-01-01'), {
        lessonId: 'les-01-01',
        content: 'Hacked',
        bookmarks: [],
        updatedAt: Timestamp.now(),
      })
    );
  });

  it('validates note size limits and enrollment modes', async () => {
    const dbA = testEnv.authenticatedContext('studentA').firestore();
    await assertFails(
      setDoc(doc(dbA, 'users/studentA/notes/les-01-01'), {
        lessonId: 'les-01-01',
        content: 'x'.repeat(20001),
        bookmarks: [],
        updatedAt: Timestamp.now(),
      })
    );

    await assertSucceeds(
      setDoc(doc(dbA, 'users/studentA/enrollments/agentic-genai-master'), {
        enrolledAt: Timestamp.now(),
        mode: 'guided',
        status: 'active',
      })
    );

    await assertFails(
      setDoc(doc(dbA, 'users/studentA/enrollments/bad-course'), {
        enrolledAt: Timestamp.now(),
        mode: 'guided',
        status: 'completed',
      })
    );
  });
});
