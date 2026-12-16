import { FINAL_ANSWER_KEYS, FINAL_QUIZZES } from '@content/modules/finalAssessments';
import { collection, doc, getDoc, getDocs, orderBy, query, where } from 'firebase/firestore';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { COURSE_MEDIA_CATALOG, type CourseMediaCatalog } from '@content/media/mediaCatalog';
import {
  AVAILABLE_LESSONS,
  AVAILABLE_LABS,
  AVAILABLE_QUIZZES,
  AVAILABLE_ANSWER_KEYS,
  AVAILABLE_VIDEO_PACKAGES,
} from '@content/modules/available';
import type {
  CourseManifest,
  LabDefinition,
  Lesson,
  ManifestModule,
  QuizAnswerKey,
  QuizDefinition,
  VideoProductionPackage,
} from '@content/schemas/curriculum';
import { firebaseCloudConfigured, getFirebaseBridge, probeFirebaseEmulator } from '@/adapters/firebaseAdapter';



async function shouldUseFirestoreRuntime(): Promise<boolean> {
  if (firebaseCloudConfigured) {
    return true;
  }
  return probeFirebaseEmulator();
}

export function getCourseManifest(): CourseManifest {
  return COURSE_MANIFEST;
}

export function getAllModules(): ManifestModule[] {
  return COURSE_MANIFEST.phases.flatMap((phase) => phase.modules);
}

export function getModuleById(moduleId: string): ManifestModule | undefined {
  return getAllModules().find((m) => m.id === moduleId);
}

export function getLessonsForModule(moduleId: string): Lesson[] {
  return AVAILABLE_LESSONS.filter((lesson) => lesson.moduleId === moduleId);
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return AVAILABLE_LESSONS.find((lesson) => lesson.id === lessonId);
}

export function getLabById(labId: string): LabDefinition | undefined {
  return AVAILABLE_LABS[labId];
}

export function getQuizById(quizId: string): QuizDefinition | undefined {
  return FINAL_QUIZZES[quizId] ?? AVAILABLE_QUIZZES[quizId];
}

export function getLocalAnswerKey(quizId: string): QuizAnswerKey | undefined {
  return FINAL_ANSWER_KEYS[quizId] ?? AVAILABLE_ANSWER_KEYS[quizId];
}

export function getVideoPackageById(packageId: string): VideoProductionPackage | undefined {
  return AVAILABLE_VIDEO_PACKAGES[packageId];
}

export function getMediaCatalog(): CourseMediaCatalog {
  return COURSE_MEDIA_CATALOG;
}

// =========================================================================
// Authoritative Firestore Runtime Queries (with Local Demo Fallback)
// =========================================================================

export async function fetchCourseManifest(): Promise<{
  data: CourseManifest;
  source: 'firestore' | 'local_fallback';
}> {
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const snap = await getDoc(doc(firestore, 'course_manifests/agentic-genai-master'));
      if (snap.exists()) {
        const cloud = snap.data() as CourseManifest;
        const published = new Map(getAllModules().filter((module) => module.contentReadiness === 'complete')
          .map((module) => [module.id, module]));
        // An older seed must not hide lessons supported by the running app.
        const phases = cloud.phases.map((phase) => ({
          ...phase,
          modules: phase.modules.map((module) =>
            module.contentReadiness === 'complete' ? module : published.get(module.id) ?? module),
        }));
        return { data: { ...cloud, phases }, source: 'firestore' };
      }
    } catch {
      // Fall back cleanly if emulator not seeded yet
    }
  }
  return { data: COURSE_MANIFEST, source: 'local_fallback' };
}

export async function fetchLessonsForModule(moduleId: string): Promise<{
  data: Lesson[];
  source: 'firestore' | 'local_fallback';
}> {
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const q = query(
        collection(firestore, 'lessons'),
        where('moduleId', '==', moduleId),
        where('status', '==', 'published'),
        orderBy('order', 'asc')
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return {
          data: snap.docs.map((d) => d.data() as Lesson),
          source: 'firestore',
        };
      }
    } catch {
      // Fallback to local TypeScript module data
    }
  }
  return { data: getLessonsForModule(moduleId), source: 'local_fallback' };
}

export async function fetchLabById(labId: string): Promise<{
  data: LabDefinition | undefined;
  source: 'firestore' | 'local_fallback';
}> {
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const snap = await getDoc(doc(firestore, `labs/${labId}`));
      if (snap.exists()) {
        const lab = snap.data() as LabDefinition;
        const referenceSolution = lab.assessmentType === 'formative_practice'
          ? getLabById(labId)?.referenceSolution
          : undefined;
        return { data: { ...lab, referenceSolution: referenceSolution ?? '' }, source: 'firestore' };
      }
    } catch {
      // Fallback
    }
  }
  return { data: getLabById(labId), source: 'local_fallback' };
}

export async function fetchQuizById(quizId: string): Promise<{
  data: QuizDefinition | undefined;
  source: 'firestore' | 'local_fallback';
}> {
  if (FINAL_QUIZZES[quizId]) return { data: FINAL_QUIZZES[quizId], source: 'local_fallback' };
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const snap = await getDoc(doc(firestore, `quizzes/${quizId}`));
      if (snap.exists()) {
        return { data: snap.data() as QuizDefinition, source: 'firestore' };
      }
    } catch {
      // Fallback
    }
  }
  return { data: getQuizById(quizId), source: 'local_fallback' };
}

export async function fetchVideoPackageById(packageId: string): Promise<VideoProductionPackage | undefined> {
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const snap = await getDoc(doc(firestore, `video_packages/${packageId}`));
      if (snap.exists()) {
        return snap.data() as VideoProductionPackage;
      }
    } catch {
      // Fallback
    }
  }
  return getVideoPackageById(packageId);
}

export async function fetchMediaCatalog(): Promise<CourseMediaCatalog> {
  if (await shouldUseFirestoreRuntime()) {
    try {
      const { firestore } = getFirebaseBridge();
      const snap = await getDoc(doc(firestore, 'media_catalog/agentic-genai-master'));
      if (snap.exists()) {
        return snap.data() as CourseMediaCatalog;
      }
    } catch {
      // Fallback
    }
  }
  return COURSE_MEDIA_CATALOG;
}
