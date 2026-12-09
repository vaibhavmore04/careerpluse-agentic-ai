/**
 * Seeds the local Firebase Firestore Emulator with:
 * - Course record & 6-phase / 30-module manifest
 * - All 30 module definitions
 * - All published lessons + study materials
 * - Public labs & private lab solutions
 * - Public quizzes & protected quiz answer keys
 * - Original video production packages & reusable Storage/local media catalog
 *
 * Usage:
 *   Set FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 and run `npm run seed:emulator`
 */
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { COURSE_MANIFEST } from '../manifest/courseManifest';
import {
  AVAILABLE_LESSONS,
  AVAILABLE_LABS,
  AVAILABLE_QUIZZES,
  AVAILABLE_ANSWER_KEYS,
  AVAILABLE_VIDEO_PACKAGES,
} from '../modules/available';
import { COURSE_MEDIA_CATALOG } from '../media/mediaCatalog';

async function main(): Promise<void> {
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.COURSE_FIREBASE_SEED_PROJECT;
  if (!emulator && !projectId) {
    throw new Error('Set FIRESTORE_EMULATOR_HOST for local seeding or explicitly select COURSE_FIREBASE_SEED_PROJECT.');
  }
  if (emulator && projectId) throw new Error('Select either emulator or cloud seeding, not both.');

  initializeApp({ projectId: projectId || 'careerpluse-agentic-ai-dev' });
  const db = getFirestore();
  const batch = db.batch();

  batch.set(db.doc(`courses/${COURSE_MANIFEST.courseId}`), {
    courseId: COURSE_MANIFEST.courseId,
    title: COURSE_MANIFEST.title,
    subtitle: COURSE_MANIFEST.subtitle,
    provider: COURSE_MANIFEST.provider,
    version: COURSE_MANIFEST.version,
    status: 'published',
    targets: COURSE_MANIFEST.targets,
  });

  batch.set(db.doc(`course_manifests/${COURSE_MANIFEST.courseId}`), COURSE_MANIFEST);

  for (const phase of COURSE_MANIFEST.phases) {
    for (const mod of phase.modules) {
      batch.set(db.doc(`modules/${mod.id}`), {
        ...mod,
        status: mod.contentReadiness === 'complete' ? 'published' : 'draft',
      });
    }
  }

  for (const lesson of AVAILABLE_LESSONS) {
    batch.set(db.doc(`lessons/${lesson.id}`), lesson);
  }

  for (const lab of Object.values(AVAILABLE_LABS)) {
    const { referenceSolution, ...publicLab } = lab;
    batch.set(db.doc(`labs/${lab.id}`), { ...publicLab, status: 'published' });
    batch.set(db.doc(`lab_solutions_private/${lab.id}`), { referenceSolution });
  }

  for (const quiz of Object.values(AVAILABLE_QUIZZES)) {
    batch.set(db.doc(`quizzes/${quiz.id}`), { ...quiz, status: 'published' });
  }

  for (const key of Object.values(AVAILABLE_ANSWER_KEYS)) {
    batch.set(db.doc(`quiz_answer_keys/${key.quizId}`), key);
  }

  for (const pkg of Object.values(AVAILABLE_VIDEO_PACKAGES)) {
    batch.set(db.doc(`video_packages/${pkg.id}`), { ...pkg, status: 'published' });
  }

  const catalogRef = db.doc(`media_catalog/${COURSE_MEDIA_CATALOG.courseId}`);
  const youtubeId = process.env.COURSE_INTRO_YOUTUBE_ID;
  if (youtubeId && !/^[A-Za-z0-9_-]{11}$/.test(youtubeId)) throw new Error('Expected an 11-character YouTube video ID.');
  batch.set(catalogRef, {
    ...COURSE_MEDIA_CATALOG,
    ...(youtubeId ? { introductionYouTubeId: youtubeId } : {}),
  }, { merge: true });

  await batch.commit();
  console.log(
    `Seeded Firestore: 1 course, 1 manifest (6 phases), 30 modules, ${AVAILABLE_LESSONS.length} lessons, ${Object.keys(AVAILABLE_LABS).length} labs + private solutions, ${Object.keys(AVAILABLE_QUIZZES).length} quizzes + protected answer keys, ${Object.keys(AVAILABLE_VIDEO_PACKAGES).length} video packages, 1 media catalog.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
