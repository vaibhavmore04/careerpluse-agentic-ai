import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import type { LearningStageKey } from '@content/schemas/curriculum';
import { firebaseCloudConfigured, firebasePracticeMode, getFirebaseBridge, probeFirebaseEmulator } from '@/adapters/firebaseAdapter';
import { getLabById, getLessonById, getLocalAnswerKey, getQuizById } from './contentService';

import { AI_MASTER_BADGE, COURSE_ID, COURSE_MODULE_COUNT, COURSE_XP, getCompletedLessons, getCourseProgress, getSkillProgress, validApplySubmission } from '@content/modules/courseProgress';
import { activityStreak, gradeQuiz, lastActivityDate, markStage, recordLab, recordQuiz, type ActivityProgress, type ActivityEvent } from '@content/modules/progressActions';
import { activeStreak, resolveActivityTimeZone } from '@content/modules/activityDate';
import { useActivityDate } from '@/hooks/useActivityDate';
import { buildSimulatedTutorReply } from '@content/modules/simulatedTutor';

export interface ApplySubmission {
  lessonId: string;
  responseText: string;
  checkedCriteria: string[];
  submittedAt: string;
}

export interface CourseCertificate {
  certId: string;
  uid: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  achievement: string;
  xpEarned: number;
  modulesCompleted: number;
  issuedAt: string;
  verifiedByFirebase: boolean;
}

export interface StudentProgress extends ActivityProgress {
  enrolled: boolean;
  progressionMode: 'guided' | 'fast_track';
  completedLessonIds: string[];
  currentModuleId: string;
  currentLessonId: string;
  stageProgressMap: Record<string, LearningStageKey[]>;
  appliedLessonIds: string[];
  passedQuizIds: string[];
  passedLabIds: string[];
  weakSkillTags: string[];
  applySubmissions: Record<string, ApplySubmission>;
  personalReflections: Record<string, string>;
  weeklyGoalLessons: number;
  xpTotal: number;
  level: number;
  streakDays: number;
  lastActiveDate: string | null;
  earnedBadges: string[];
  skillScores: Record<string, number>;
  notesByLesson: Record<string, string>;
  activityHistory: ActivityEvent[];
  certificate?: CourseCertificate;
}

const DEFAULT_PROGRESS: StudentProgress = {
  enrolled: false,
  progressionMode: 'guided',
  completedLessonIds: [],
  currentModuleId: 'mod-01',
  currentLessonId: 'les-01-01',
  stageProgressMap: {},
  appliedLessonIds: [],
  passedQuizIds: [],
  passedLabIds: [],
  weakSkillTags: [],
  applySubmissions: {},
  personalReflections: {},
  weeklyGoalLessons: 3,
  xpTotal: 0,
  level: 1,
  streakDays: 0,
  lastActiveDate: null,
  earnedBadges: [],
  skillScores: {
    'ai-foundations': 0,
    'ml-mental-models': 0,
    'generative-ai': 0,
    'llm-basics': 0,
    tokenization: 0,
    'multimodal-ai': 0,
    'agent-loops': 0,
    'tool-use': 0,
    'ai-architecture': 0,
  },
  notesByLesson: {},
  activityHistory: [],
};

const STORAGE_KEY = 'cp_agentic_ai_local_progress_v2';
const LOCAL_USER_KEY = 'cp_agentic_ai_local_user_v1';
const deviceTimeZone = resolveActivityTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);

function newStudentProfile(displayName: string, email: string, timeZone: string) {
  return {
    displayName,
    email,
    role: 'student',
    preferredAssistLang: 'en',
    timeZone,
    createdAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  };
}

export interface QuizGradeResult {
  score: number;
  passed: boolean;
  xpAwarded: number;
  weakTags: string[];
  feedback: Record<string, { correct: boolean; correctIndex: number; explanation: string }>;
}

interface LearningContextValue {
  backendMode: 'checking' | 'firebase_emulator' | 'local_browser';
  user: { uid: string; displayName: string; email: string } | null;
  progress: StudentProgress;
  progressReady: boolean;
  syncError: string;
  previewEnabled: boolean;
  timeZone: string;
  setTimeZone: (timeZone: string) => Promise<void>;
  setPreviewEnabled: (enabled: boolean) => void;
  signInLocalDemo: (name?: string) => void;
  signInFirebase: (email: string, password: string) => Promise<void>;
  registerFirebase: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  enrollCourse: (mode: 'guided' | 'fast_track') => Promise<void>;
  setWeeklyGoal: (targetLessons: number) => Promise<void>;
  completeStage: (
    moduleId: string,
    lessonId: string,
    stageKey: LearningStageKey,
    skillTags: string[],
    predictionChoice?: number
  ) => Promise<{ xpAwarded: number }>;
  submitQuiz: (
    quizId: string,
    lessonId: string,
    answers: Record<string, number>
  ) => Promise<QuizGradeResult>;
  submitLab: (
    labId: string,
    lessonId: string,
    code: string,
    passedTests: number,
    totalTests: number
  ) => Promise<{ passed: boolean; xpAwarded: number }>;
  submitApplyTask: (
    lessonId: string,
    responseText: string,
    checkedCriteria: string[]
  ) => Promise<void>;
  saveReflection: (lessonId: string, reflectionText: string) => Promise<void>;
  saveLessonNote: (lessonId: string, noteText: string) => Promise<void>;
  askTutor: (
    lessonId: string,
    lessonTitle: string,
    question: string,
    assistLang: 'en'
  ) => Promise<{ mode: string; reply: string }>;
  issueCertificate: () => Promise<CourseCertificate>;
  resetLocalProgress: () => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

function loadLocalProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function summarizeProgress(progress: StudentProgress, today: string): StudentProgress {
  const { xp, level, unlockedModuleIds, completedModuleIds, courseCompleted } = getCourseProgress(progress);
  const completedLessonIds = getCompletedLessons(progress);
  const allowedLabs = progress.passedLabIds.filter((id) => unlockedModuleIds.includes(getLabById(id)?.moduleId ?? ''));
  const validResume = unlockedModuleIds.includes(progress.currentModuleId)
    && getLessonById(progress.currentLessonId)?.moduleId === progress.currentModuleId;
  const earnedBadges = [
    ...(completedLessonIds.length ? ['first-lesson-loop'] : []),
    ...(completedModuleIds.includes('mod-01') ? ['phase1-foundations-explorer'] : []),
    ...(completedModuleIds.includes('mod-02') ? ['python-for-ai'] : []),
    ...(completedModuleIds.includes('mod-03') ? ['prompt-engineer'] : []),
    ...(completedModuleIds.includes('mod-04') ? ['llm-mechanics'] : []),
    ...(completedModuleIds.includes('mod-05') ? ['multimodal-builder'] : []),
    ...(new Set(allowedLabs).size >= 3 ? ['pyodide-builder'] : []),
    ...(courseCompleted ? [AI_MASTER_BADGE] : []),
  ];
  return {
    ...progress, xpTotal: xp, level, completedLessonIds, earnedBadges,
    skillScores: getSkillProgress(progress),
    currentModuleId: validResume ? progress.currentModuleId : 'mod-01',
    currentLessonId: validResume ? progress.currentLessonId : 'les-01-01',
    streakDays: activeStreak(activityStreak(progress, progress.timeZone ?? 'UTC'), lastActivityDate(progress, progress.timeZone ?? 'UTC'), today),
    activityHistory: progress.activityHistory.map((event) => event.courseXP ? event : { ...event, xpDelta: 0 }),
  };
}

// Simulated tutor logic lives in @content/modules/simulatedTutor so frontend and functions share one source.

export function LearningProvider({ children }: { children: ReactNode }) {
  const [backendMode, setBackendMode] = useState<'checking' | 'firebase_emulator' | 'local_browser'>(
    firebaseCloudConfigured || import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true' ? 'checking' : 'local_browser',
  );
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [localUser, setLocalUser] = useState<{ uid: string; displayName: string; email: string } | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [rawProgress, setProgress] = useState<StudentProgress>(loadLocalProgress);
  const [accountReady, setAccountReady] = useState(false);
  const [previewRequested, setPreviewEnabled] = useState(false);
  const [syncError, setSyncError] = useState('');
  const [accountTimeZone, setAccountTimeZone] = useState('UTC');
  const timeZone = fbUser ? accountTimeZone : resolveActivityTimeZone(rawProgress.timeZone, deviceTimeZone);
  const today = useActivityDate(timeZone);
  const progress = useMemo(() => summarizeProgress({ ...rawProgress, timeZone }, today), [rawProgress, today, timeZone]);

  useEffect(() => {
    if (fbUser) return;
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setProgress(loadLocalProgress());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [fbUser]);

  useEffect(() => {
    if (firebaseCloudConfigured) {
      setBackendMode('firebase_emulator');
      return;
    }
    let active = true;
    probeFirebaseEmulator().then((reachable) => {
      if (!active) return;
      setBackendMode(reachable ? 'firebase_emulator' : 'local_browser');
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (backendMode !== 'firebase_emulator') return;
    const { auth, firestore } = getFirebaseBridge();
    let unsubProgress: (() => void) | undefined;
    let unsubEnrollment: (() => void) | undefined;
    let unsubNotes: (() => void) | undefined;

    let unsubPreferences: (() => void) | undefined;
    let unsubCertificate: (() => void) | undefined;
    let unsubProfile: (() => void) | undefined;
    let authRevision = 0;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const revision = ++authRevision;
      setFbUser(user);
      setSyncError('');
      setAccountReady(!user);
      unsubProgress?.();
      unsubEnrollment?.();
      unsubNotes?.();
      unsubPreferences?.();
      unsubCertificate?.();
      unsubProfile?.();
      setAccountTimeZone('UTC');
      let certificateId: string | undefined;

      if (!user) {
        setProgress(loadLocalProgress());
        return;
      }

      // Reset to clean state before hydrating this specific user's Firestore data (strict isolation)
      setProgress(DEFAULT_PROGRESS);

      const reportSyncError = () => {
        if (revision !== authRevision) return;
        setSyncError('Some account data could not be loaded from Firebase. Reload to retry.');
      };
      unsubProfile = onSnapshot(doc(firestore, 'users', user.uid), { includeMetadataChanges: true }, (profile) => {
        if (revision === authRevision && !profile.metadata.hasPendingWrites) {
          setAccountTimeZone(resolveActivityTimeZone(profile.data()?.timeZone));
        }
      }, reportSyncError);
      const enrollment = doc(firestore, `users/${user.uid}/enrollments/agentic-genai-master`);
      unsubEnrollment = onSnapshot(enrollment, (snap) => {
        if (revision !== authRevision) return;
        setProgress((prev) => ({ ...prev, enrolled: snap.exists() || prev.enrolled, progressionMode: snap.data()?.mode ?? prev.progressionMode }));
      }, reportSyncError);
      unsubNotes = onSnapshot(collection(firestore, `users/${user.uid}/notes`), (notesSnap) => {
        if (revision !== authRevision) return;
        const notesByLesson: Record<string, string> = {};
        const applySubmissions: Record<string, ApplySubmission> = {};
        const personalReflections: Record<string, string> = {};
        notesSnap.forEach((d) => {
          const data = d.data();
          if (d.id.startsWith('apply_')) {
            try {
              const lid = d.id.replace(/^apply_/, '');
              applySubmissions[lid] = JSON.parse(data.content) as ApplySubmission;
            } catch {
              // ignore malformed
            }
          } else if (d.id.startsWith('reflect_')) {
            const lid = d.id.replace(/^reflect_/, '');
            personalReflections[lid] = String(data.content ?? '');
          } else {
            notesByLesson[data.lessonId ?? d.id] = String(data.content ?? '');
          }
        });
        setProgress((prev) => ({ ...prev, notesByLesson, applySubmissions, personalReflections }));
      }, reportSyncError);

      if (!firebasePracticeMode) {
        const preferences = doc(firestore, `users/${user.uid}/practice_progress/agentic-genai-master`);
        unsubPreferences = onSnapshot(preferences, (snap) => {
          if (revision !== authRevision) return;
          setProgress((prev) => ({ ...prev, weeklyGoalLessons: snap.data()?.weeklyGoalLessons ?? prev.weeklyGoalLessons }));
        }, reportSyncError);
      }

      const collectionName = firebasePracticeMode ? 'practice_progress' : 'progress';
      const ref = doc(firestore, `users/${user.uid}/${collectionName}/agentic-genai-master`);
      unsubProgress = onSnapshot(ref, (snap) => {
        if (revision !== authRevision) return;
        setAccountReady(true);
        if (snap.exists()) {
          const d = snap.data();
          if (!firebasePracticeMode && d.certificateId !== certificateId) {
            certificateId = d.certificateId;
            unsubCertificate?.();
            if (certificateId) {
              unsubCertificate = onSnapshot(doc(firestore, 'certificates', certificateId), (certificate) => {
                if (revision !== authRevision || certificate.id !== certificateId) return;
                const record = certificate.data() as CourseCertificate | undefined;
                setProgress((prev) => ({ ...prev, certificate: record?.uid === user.uid ? record : undefined }));
              }, reportSyncError);
            } else {
              setProgress((prev) => ({ ...prev, certificate: undefined }));
            }
          }
          setProgress((prev) => ({
            ...prev,
            enrolled: prev.enrolled || (!firebasePracticeMode || Boolean(d.completedLessonIds?.length || d.currentLessonId)),
            completedLessonIds: d.completedLessonIds ?? [],
            currentModuleId: d.currentModuleId ?? 'mod-01',
            currentLessonId: d.currentLessonId ?? 'les-01-01',
            stageProgressMap: d.stageProgressMap ?? {},
            appliedLessonIds: d.appliedLessonIds ?? [],
            passedQuizIds: d.passedQuizIds ?? [],
            passedLabIds: d.passedLabIds ?? [],
            xpTotal: d.xpTotal ?? 0,
            level: d.level ?? 1,
            streakDays: d.streakDays ?? 0,
            lastActiveDate: d.lastActiveDate ?? d.lastStreakDate ?? null,
            weeklyGoalLessons: firebasePracticeMode ? d.weeklyGoalLessons ?? prev.weeklyGoalLessons : prev.weeklyGoalLessons,
            weakSkillTags: d.weakSkillTags ?? prev.weakSkillTags,
            earnedBadges: d.earnedBadges ?? [],
            skillScores: { ...DEFAULT_PROGRESS.skillScores, ...(d.skillScores ?? {}) },
            activityHistory: d.activityHistory ?? prev.activityHistory,
            activityDays: d.activityDays,
            activityBuckets: d.activityBuckets,
            lastActivityAt: d.lastActivityAt,
            streakTimeZone: d.streakTimeZone,
            certificate: firebasePracticeMode ? d.certificate : prev.certificate,
          }));
        }
      }, () => {
        reportSyncError();
        if (revision === authRevision) setAccountReady(true);
      });
    }, () => {
      setSyncError('Firebase sign-in state could not be loaded. Reload to retry.');
      setAccountReady(true);
    });

    return () => {
      authRevision += 1;
      unsubAuth();
      unsubProgress?.();
      unsubEnrollment?.();
      unsubNotes?.();
      unsubPreferences?.();
      unsubCertificate?.();
      unsubProfile?.();
    };
  }, [backendMode]);

  const persistLocal = useCallback((next: StudentProgress) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setProgress(next);
  }, []);

  const recordPractice = useCallback(async <T,>(update: (current: StudentProgress) => {
    next: Partial<StudentProgress>;
    result: T;
  }): Promise<T> => {
    if (backendMode === 'firebase_emulator' && fbUser) {
      const { firestore } = getFirebaseBridge();
      const ref = doc(firestore, `users/${fbUser.uid}/practice_progress/agentic-genai-master`);
      return runTransaction(firestore, async (transaction) => {
        const [snapshot, profile] = await Promise.all([
          transaction.get(ref), transaction.get(doc(firestore, 'users', fbUser.uid)),
        ]);
        const current = { ...DEFAULT_PROGRESS, ...snapshot.data(), timeZone: resolveActivityTimeZone(profile.data()?.timeZone) };
        const { next, result } = update(current);
        if (Object.keys(next).length) {
          const { xp, level } = getCourseProgress({ ...current, ...next });
          transaction.set(ref, { ...next, xpTotal: xp, level }, { merge: true });
        }
        return result;
      });
    }
    const save = () => {
      const current = loadLocalProgress();
      const { next, result } = update({ ...current, timeZone: resolveActivityTimeZone(current.timeZone, deviceTimeZone) });
      persistLocal({ ...current, ...next, enrolled: next.enrolled ?? (current.enrolled || Boolean(next.currentLessonId)) });
      return result;
    };
    return navigator.locks ? navigator.locks.request(STORAGE_KEY, save) : save();
  }, [backendMode, fbUser, persistLocal]);

  const setTimeZone = useCallback(async (requested: string) => {
    const timeZone = resolveActivityTimeZone(requested.trim(), '');
    if (!timeZone) throw new Error('Enter a valid timezone, such as Asia/Kolkata.');
    if (backendMode === 'firebase_emulator' && fbUser) {
      const { firestore } = getFirebaseBridge();
      const ref = doc(firestore, 'users', fbUser.uid);
      await runTransaction(firestore, async (transaction) => {
        if ((await transaction.get(ref)).exists()) {
          transaction.update(ref, { timeZone });
        } else {
          if (!fbUser.email) throw new Error('An account email is required to save your timezone.');
          transaction.set(ref, newStudentProfile(fbUser.displayName || 'CareerPluse Learner', fbUser.email, timeZone));
        }
      });
      return;
    }
    await recordPractice(() => ({ next: { timeZone }, result: undefined }));
  }, [backendMode, fbUser, recordPractice]);

  const signInLocalDemo = useCallback((name = 'Demo Learner') => {
    const demo = { uid: 'local-demo', displayName: name, email: 'demo@careerpluse.local' };
    setLocalUser(demo);
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(demo));
  }, []);

  const signInFirebase = useCallback(async (email: string, password: string) => {
    const { auth, firestore } = getFirebaseBridge();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await setDoc(
      doc(firestore, `users/${cred.user.uid}`),
      { lastActiveAt: serverTimestamp() },
      { merge: true }
    ).catch(() => {});
  }, []);

  const registerFirebase = useCallback(async (name: string, email: string, password: string) => {
    const { auth, firestore } = getFirebaseBridge();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const profile = doc(firestore, 'users', cred.user.uid);
    await runTransaction(firestore, async (transaction) => {
      if (!(await transaction.get(profile)).exists()) {
        transaction.set(profile, newStudentProfile(name, email, deviceTimeZone));
      }
    });
    await setDoc(doc(firestore, `users/${cred.user.uid}/enrollments/agentic-genai-master`), {
      enrolledAt: serverTimestamp(),
      mode: 'guided',
      status: 'active',
    });
  }, []);

  const logout = useCallback(async () => {
    if (backendMode === 'firebase_emulator' && fbUser) {
      const { auth } = getFirebaseBridge();
      await signOut(auth);
      setProgress(loadLocalProgress());
    } else {
      setLocalUser(null);
      localStorage.removeItem(LOCAL_USER_KEY);
    }
  }, [backendMode, fbUser]);

  const enrollCourse = useCallback(
    async (mode: 'guided' | 'fast_track') => {
      if (backendMode === 'firebase_emulator' && fbUser) {
        const { firestore } = getFirebaseBridge();
        const enrollRef = doc(firestore, `users/${fbUser.uid}/enrollments/agentic-genai-master`);
        const existing = await getDoc(enrollRef);
        if (existing.exists()) {
          await setDoc(enrollRef, { mode }, { merge: true });
        } else {
          await setDoc(enrollRef, {
            enrolledAt: serverTimestamp(),
            mode,
            status: 'active',
          });
        }
        setProgress((prev) => ({ ...prev, enrolled: true, progressionMode: mode }));
        return;
      }

      const event: ActivityEvent = {
        id: `evt-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'enroll',
        title: `Selected ${mode === 'guided' ? 'Guided Path' : 'Diagnostic Fast-Track'} mode`,
        xpDelta: 0,
        verifiedByFirebase: false,
      };
      await recordPractice((current) => ({
        next: { enrolled: true, progressionMode: mode, activityHistory: [event, ...current.activityHistory].slice(0, 30) },
        result: undefined,
      }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const setWeeklyGoal = useCallback(
    async (targetLessons: number) => {
      const clamped = Math.max(1, Math.min(10, targetLessons));
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { firestore } = getFirebaseBridge();
        await setDoc(doc(firestore, `users/${fbUser.uid}/practice_progress/agentic-genai-master`),
          { weeklyGoalLessons: clamped }, { merge: true });
        return;
      }
      await recordPractice(() => ({ next: { weeklyGoalLessons: clamped }, result: undefined }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const completeStage = useCallback(
    async (moduleId: string, lessonId: string, stageKey: LearningStageKey, skillTags: string[], predictionChoice?: number) => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { courseId: string; moduleId: string; lessonId: string; stageKey: LearningStageKey; skillTags: string[]; predictionChoice?: number },
          { xpAwarded: number }
        >(functions, 'completeLessonStage');
        const res = await fn({
          courseId: 'agentic-genai-master',
          moduleId,
          lessonId,
          stageKey,
          skillTags,
          ...(predictionChoice === undefined ? {} : { predictionChoice }),
        });
        return { xpAwarded: res.data.xpAwarded };
      }

      let accountApply: ApplySubmission | undefined;
      if (fbUser && stageKey === 'apply') {
        const { firestore } = getFirebaseBridge();
        const note = await getDoc(doc(firestore, `users/${fbUser.uid}/notes/apply_${lessonId}`));
        if (note.exists()) accountApply = JSON.parse(note.data().content);
      }
      return recordPractice((current) => {
        const submitted = validApplySubmission(lessonId, fbUser ? accountApply : current.applySubmissions[lessonId]);
        const { next, xpAwarded } = markStage(current, lessonId, moduleId, stageKey, submitted, false, predictionChoice);
        return { next, result: { xpAwarded } };
      });
    },
    [backendMode, fbUser, recordPractice]
  );

  const submitQuiz = useCallback(
    async (quizId: string, lessonId: string, answers: Record<string, number>): Promise<QuizGradeResult> => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { courseId: string; quizId: string; lessonId: string; answers: Record<string, number> },
          QuizGradeResult
        >(functions, 'submitQuizAttempt');
        const res = await fn({ courseId: 'agentic-genai-master', quizId, lessonId, answers });
        return res.data;
      }

      const quiz = getQuizById(quizId);
      const key = getLocalAnswerKey(quizId);
      if (!quiz || !key) throw new Error('Quiz definition or answer key unavailable.');
      return recordPractice((current) => recordQuiz(current, lessonId, quiz, gradeQuiz(quiz, key, answers), false));
    },
    [backendMode, fbUser, recordPractice]
  );

  const submitLab = useCallback(
    async (labId: string, lessonId: string, code: string, passedTests: number, totalTests: number) => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { courseId: string; labId: string; lessonId: string; code: string; passedTests: number; totalTests: number },
          { passed: boolean; xpAwarded: number }
        >(functions, 'submitLabPass');
        const res = await fn({ courseId: 'agentic-genai-master', labId, lessonId, code, passedTests, totalTests });
        return res.data;
      }

      return recordPractice((current) => recordLab(current, lessonId, labId, passedTests, totalTests));
    },
    [backendMode, fbUser, recordPractice]
  );

  const submitApplyTask = useCallback(
    async (lessonId: string, responseText: string, checkedCriteria: string[]) => {
      if (!validApplySubmission(lessonId, { responseText, checkedCriteria })) {
        throw new Error('Write at least 25 characters and select a self-check criterion.');
      }
      const submission: ApplySubmission = {
        lessonId,
        responseText,
        checkedCriteria,
        submittedAt: new Date().toISOString(),
      };

      if (backendMode === 'firebase_emulator' && fbUser) {
        const { firestore } = getFirebaseBridge();
        await setDoc(doc(firestore, `users/${fbUser.uid}/notes/apply_${lessonId}`), {
          lessonId,
          content: JSON.stringify(submission),
          bookmarks: [],
          updatedAt: serverTimestamp(),
        });
        return;
      }

      await recordPractice((current) => ({
        next: { applySubmissions: { ...current.applySubmissions, [lessonId]: submission } },
        result: undefined,
      }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const saveReflection = useCallback(
    async (lessonId: string, reflectionText: string) => {
      if (backendMode === 'firebase_emulator' && fbUser) {
        const { firestore } = getFirebaseBridge();
        await setDoc(doc(firestore, `users/${fbUser.uid}/notes/reflect_${lessonId}`), {
          lessonId,
          content: reflectionText,
          bookmarks: [],
          updatedAt: serverTimestamp(),
        });
        return;
      }

      await recordPractice((current) => ({
        next: { personalReflections: { ...current.personalReflections, [lessonId]: reflectionText } },
        result: undefined,
      }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const saveLessonNote = useCallback(
    async (lessonId: string, noteText: string) => {
      if (backendMode === 'firebase_emulator' && fbUser) {
        const { firestore } = getFirebaseBridge();
        await setDoc(doc(firestore, `users/${fbUser.uid}/notes/${lessonId}`), {
          lessonId,
          content: noteText,
          bookmarks: [],
          updatedAt: serverTimestamp(),
        });
        return;
      }

      await recordPractice((current) => ({
        next: { notesByLesson: { ...current.notesByLesson, [lessonId]: noteText } },
        result: undefined,
      }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const askTutor = useCallback(
    async (lessonId: string, lessonTitle: string, question: string, assistLang: 'en') => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { lessonId: string; lessonTitle: string; question: string; assistLang: 'en' },
          { mode: string; reply: string }
        >(functions, 'askLessonTutor');
        const res = await fn({ lessonId, lessonTitle, question, assistLang });
        return res.data;
      }

      return buildSimulatedTutorReply(lessonId, lessonTitle, question);
    },
    [backendMode, fbUser]
  );

  const resetLocalProgress = useCallback(() => {
    if (!fbUser) persistLocal({ ...DEFAULT_PROGRESS, timeZone: loadLocalProgress().timeZone });
  }, [fbUser, persistLocal]);

  const issueCertificate = useCallback(async (): Promise<CourseCertificate> => {
    if (import.meta.env.DEV && previewRequested) {
      throw new Error('Certificates cannot be issued in Preview Mode.');
    }

    if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
      const { functions } = getFirebaseBridge();
      const fn = httpsCallable<
        { displayName?: string },
        { certificate: CourseCertificate; alreadyIssued: boolean }
      >(functions, 'issueCourseCertificate');
      const res = await fn({ displayName: fbUser.displayName ?? undefined });
      return res.data.certificate;
    }

    const uid = fbUser?.uid ?? localUser?.uid ?? 'local-demo-learner';
    const studentName =
      fbUser?.displayName?.trim() ||
      localUser?.displayName?.trim() ||
      'CareerPluse Learner';
    const certId = `CP-AIM-${Math.abs(
      Array.from(`${uid}:${COURSE_ID}`).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)
    )
      .toString(16)
      .toUpperCase()
      .padStart(8, '0')}`;

    const cert: CourseCertificate = {
      certId,
      uid,
      studentName,
      courseId: COURSE_ID,
      courseTitle: 'Master Program in Agentic AI & Generative AI',
      achievement: 'AI Master',
      xpEarned: COURSE_XP,
      modulesCompleted: COURSE_MODULE_COUNT,
      issuedAt: new Date().toISOString(),
      verifiedByFirebase: false,
    };

    return recordPractice((current) => {
      if (!getCourseProgress(current).courseCompleted) {
        throw new Error('Complete all 30 modules, mandatory activities, module finals, and 1,000 XP to unlock your certificate.');
      }
      if (current.certificate) return { next: {}, result: current.certificate };
      return { next: { certificate: cert }, result: cert };
    });
  }, [backendMode, fbUser, localUser, previewRequested, recordPractice]);

  const activeUser =
    backendMode === 'firebase_emulator'
      ? fbUser
        ? {
            uid: fbUser.uid,
            displayName: fbUser.displayName ?? 'Student',
            email: fbUser.email ?? '',
          }
        : null
      : localUser;

  return (
    <LearningContext.Provider
      value={{
        backendMode,
        user: activeUser,
        progress,
        syncError,
        previewEnabled: Boolean(import.meta.env.DEV && previewRequested),
        timeZone,
        setTimeZone,
        setPreviewEnabled,
        progressReady: backendMode === 'local_browser' || (backendMode === 'firebase_emulator' && accountReady),
        signInLocalDemo,
        signInFirebase,
        registerFirebase,
        logout,
        enrollCourse,
        setWeeklyGoal,
        completeStage,
        submitQuiz,
        submitLab,
        submitApplyTask,
        saveReflection,
        saveLessonNote,
        askTutor,
        issueCertificate,
        resetLocalProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

// Only the lesson route gets a preview context. The roadmap, dashboard, and
// profile keep reading the real account and never see this unsaved evidence.
export function PreviewLessonBoundary({ children }: { children: ReactNode }) {
  const learning = useLearning();
  return import.meta.env.DEV && learning.previewEnabled
    ? <PreviewLessonSession>{children}</PreviewLessonSession>
    : <>{children}</>;
}

function PreviewLessonSession({ children }: { children: ReactNode }) {
  const learning = useLearning();
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const latest = useRef(progress);

  function update(patch: Partial<StudentProgress>) {
    latest.current = { ...latest.current, ...patch };
    setProgress(latest.current);
  }

  return (
    <LearningContext.Provider value={{
      ...learning,
      backendMode: 'local_browser',
      user: null,
      progress,
      progressReady: true,
      syncError: '',
      async completeStage(moduleId, lessonId, stage, _skillTags, predictionChoice) {
        const current = latest.current;
        const submitted = validApplySubmission(lessonId, current.applySubmissions[lessonId]);
        const { next, xpAwarded } = markStage(current, lessonId, moduleId, stage, submitted, false, predictionChoice, true);
        update(next);
        return { xpAwarded };
      },
      async submitQuiz(quizId, lessonId, answers) {
        const quiz = getQuizById(quizId);
        const key = getLocalAnswerKey(quizId);
        if (!quiz || !key) throw new Error('Quiz definition or answer key unavailable.');
        const { result, next } = recordQuiz(latest.current, lessonId, quiz, gradeQuiz(quiz, key, answers), false, true);
        update(next);
        return result;
      },
      async submitLab(labId, lessonId, _code, passedTests, totalTests) {
        const { result, next } = recordLab(latest.current, lessonId, labId, passedTests, totalTests, true);
        update(next);
        return result;
      },
      async submitApplyTask(lessonId, responseText, checkedCriteria) {
        if (!validApplySubmission(lessonId, { responseText, checkedCriteria })) {
          throw new Error('Write at least 25 characters and select a self-check criterion.');
        }
        const submission = { lessonId, responseText, checkedCriteria, submittedAt: new Date().toISOString() };
        update({ applySubmissions: { ...latest.current.applySubmissions, [lessonId]: submission } });
      },
      async saveReflection(lessonId, text) {
        update({ personalReflections: { ...latest.current.personalReflections, [lessonId]: text } });
      },
      async saveLessonNote(lessonId, text) {
        update({ notesByLesson: { ...latest.current.notesByLesson, [lessonId]: text } });
      },
      async askTutor(lessonId, title, question) {
        return buildSimulatedTutorReply(lessonId, title, question);
      },
      async issueCertificate() {
        throw new Error('Certificates cannot be issued in Preview Mode.');
      },
    }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used within LearningProvider');
  return ctx;
}
