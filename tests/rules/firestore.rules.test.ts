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
import { doc, getDoc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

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
    await assertSucceeds(setDoc(doc(owner, path), { xpTotal: 15, weeklyGoalLessons: 3, passedQuizIds: [] }));
    await assertSucceeds(getDoc(doc(owner, path)));
    await assertFails(getDoc(doc(other, path)));
    await assertFails(getDoc(doc(guest, path)));
    await assertFails(updateDoc(doc(other, path), { xpTotal: 200 }));
    await assertFails(updateDoc(doc(owner, path), { verifiedByFirebase: true }));
    await assertFails(setDoc(doc(owner, 'users/studentA/progress/agentic-genai-master'), { xpTotal: 200 }));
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
