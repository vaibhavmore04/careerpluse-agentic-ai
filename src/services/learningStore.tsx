import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
import { getLocalAnswerKey, getQuizById } from './contentService';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'stage' | 'lab' | 'quiz' | 'apply' | 'reflect' | 'enroll';
  title: string;
  xpDelta: number;
  verifiedByFirebase: boolean;
}

export interface ApplySubmission {
  lessonId: string;
  responseText: string;
  checkedCriteria: string[];
  submittedAt: string;
}

export interface StudentProgress {
  enrolled: boolean;
  progressionMode: 'guided' | 'fast_track';
  completedLessonIds: string[];
  currentModuleId: string;
  currentLessonId: string;
  stageProgressMap: Record<string, LearningStageKey[]>;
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
}

const DEFAULT_PROGRESS: StudentProgress = {
  enrolled: false,
  progressionMode: 'guided',
  completedLessonIds: [],
  currentModuleId: 'mod-01',
  currentLessonId: 'les-01-01',
  stageProgressMap: {},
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
    skillTags: string[]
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
    assistLang: 'en' | 'hinglish' | 'mr'
  ) => Promise<{ mode: string; reply: string }>;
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

function nextStreak(prevDate: string | null, prevStreak: number): { streakDays: number; lastActiveDate: string } {
  const today = new Date().toISOString().slice(0, 10);
  if (prevDate === today) return { streakDays: Math.max(1, prevStreak), lastActiveDate: today };
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  return {
    streakDays: prevDate === yesterday ? prevStreak + 1 : 1,
    lastActiveDate: today,
  };
}

export function LearningProvider({ children }: { children: ReactNode }) {
  const [backendMode, setBackendMode] = useState<'checking' | 'firebase_emulator' | 'local_browser'>('checking');
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [localUser, setLocalUser] = useState<{ uid: string; displayName: string; email: string } | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      return raw ? JSON.parse(raw) : { uid: 'local-demo', displayName: 'Demo Learner', email: 'demo@careerpluse.local' };
    } catch {
      return null;
    }
  });
  const [progress, setProgress] = useState<StudentProgress>(loadLocalProgress);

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

    let authRevision = 0;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const revision = ++authRevision;
      setFbUser(user);
      unsubProgress?.();
      unsubEnrollment?.();
      unsubNotes?.();

      if (!user) {
        setProgress(DEFAULT_PROGRESS);
        return;
      }

      // Reset to clean state before hydrating this specific user's Firestore data (strict isolation)
      setProgress(DEFAULT_PROGRESS);

      const enrollment = doc(firestore, `users/${user.uid}/enrollments/agentic-genai-master`);
      unsubEnrollment = onSnapshot(enrollment, (snap) => {
        if (revision !== authRevision || !snap.exists()) return;
        setProgress((prev) => ({ ...prev, enrolled: true, progressionMode: snap.data().mode }));
      });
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
      });

      const collectionName = firebasePracticeMode ? 'practice_progress' : 'progress';
      const ref = doc(firestore, `users/${user.uid}/${collectionName}/agentic-genai-master`);
      unsubProgress = onSnapshot(ref, (snap) => {
        if (revision === authRevision && snap.exists()) {
          const d = snap.data();
          setProgress((prev) => ({
            ...prev,
            enrolled: prev.enrolled || (!firebasePracticeMode || Boolean(d.completedLessonIds?.length || d.currentLessonId)),
            completedLessonIds: d.completedLessonIds ?? [],
            currentModuleId: d.currentModuleId ?? 'mod-01',
            currentLessonId: d.currentLessonId ?? 'les-01-01',
            stageProgressMap: d.stageProgressMap ?? {},
            passedQuizIds: d.passedQuizIds ?? [],
            passedLabIds: d.passedLabIds ?? [],
            xpTotal: d.xpTotal ?? 0,
            level: d.level ?? 1,
            streakDays: d.streakDays ?? 0,
            lastActiveDate: d.lastActiveDate ?? null,
            weeklyGoalLessons: d.weeklyGoalLessons ?? prev.weeklyGoalLessons,
            weakSkillTags: d.weakSkillTags ?? prev.weakSkillTags,
            earnedBadges: d.earnedBadges ?? [],
            skillScores: { ...DEFAULT_PROGRESS.skillScores, ...(d.skillScores ?? {}) },
            activityHistory: d.activityHistory ?? prev.activityHistory,
          }));
        }
      });
    });

    return () => {
      authRevision += 1;
      unsubAuth();
      unsubProgress?.();
      unsubEnrollment?.();
      unsubNotes?.();
    };
  }, [backendMode]);

  const persistLocal = useCallback((next: StudentProgress) => {
    setProgress(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const recordPractice = useCallback(async <T,>(update: (current: StudentProgress) => {
    next: Partial<StudentProgress>;
    result: T;
  }): Promise<T> => {
    if (backendMode === 'checking') throw new Error('Please wait for storage to connect.');
    if (backendMode === 'firebase_emulator') {
      if (!fbUser) throw new Error('Sign in to save your progress.');
      const { firestore } = getFirebaseBridge();
      const ref = doc(firestore, `users/${fbUser.uid}/practice_progress/agentic-genai-master`);
      return runTransaction(firestore, async (transaction) => {
        const snapshot = await transaction.get(ref);
        const current = { ...DEFAULT_PROGRESS, ...snapshot.data() };
        const { next, result } = update(current);
        if (Object.keys(next).length) transaction.set(ref, next, { merge: true });
        return result;
      });
    }
    const current = loadLocalProgress();
    const { next, result } = update(current);
    persistLocal({ ...current, ...next, enrolled: current.enrolled || Boolean(next.currentLessonId) });
    return result;
  }, [backendMode, fbUser, persistLocal]);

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
    await setDoc(doc(firestore, `users/${cred.user.uid}`), {
      displayName: name,
      email,
      role: 'student',
      preferredAssistLang: 'en',
      createdAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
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
      setProgress(DEFAULT_PROGRESS);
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

      if (backendMode !== 'local_browser') throw new Error('Sign in to save your work.');
      const event: ActivityEvent = {
        id: `evt-${Date.now()}`,
        timestamp: new Date().toISOString(),
        type: 'enroll',
        title: `Selected ${mode === 'guided' ? 'Guided Path' : 'Diagnostic Fast-Track'} mode`,
        xpDelta: 0,
        verifiedByFirebase: false,
      };
      persistLocal({
        ...progress,
        enrolled: true,
        progressionMode: mode,
        activityHistory: [event, ...progress.activityHistory].slice(0, 30),
      });
    },
    [backendMode, fbUser, persistLocal, progress]
  );

  const setWeeklyGoal = useCallback(
    async (targetLessons: number) => {
      const clamped = Math.max(1, Math.min(10, targetLessons));
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        setProgress((prev) => ({ ...prev, weeklyGoalLessons: clamped }));
        return;
      }
      await recordPractice(() => ({ next: { weeklyGoalLessons: clamped }, result: undefined }));
    },
    [backendMode, fbUser, recordPractice]
  );

  const completeStage = useCallback(
    async (moduleId: string, lessonId: string, stageKey: LearningStageKey, skillTags: string[]) => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { courseId: string; moduleId: string; lessonId: string; stageKey: LearningStageKey; skillTags: string[] },
          { xpAwarded: number }
        >(functions, 'completeLessonStage');
        const res = await fn({
          courseId: 'agentic-genai-master',
          moduleId,
          lessonId,
          stageKey,
          skillTags,
        });
        return { xpAwarded: res.data.xpAwarded };
      }

      return recordPractice((progress) => {
        const prevStages = new Set(progress.stageProgressMap[lessonId] ?? []);
        if (prevStages.has(stageKey)) return { result: { xpAwarded: 0 }, next: {} };
        prevStages.add(stageKey);
        const updatedMap = { ...progress.stageProgressMap, [lessonId]: Array.from(prevStages) };

        const completed = new Set(progress.completedLessonIds);
        let xpDelta = 15;
        if (prevStages.size >= 8 && !completed.has(lessonId)) {
          completed.add(lessonId);
          xpDelta += 100;
        }

        const skillScores = { ...progress.skillScores };
        for (const tag of skillTags) {
          skillScores[tag] = Math.min(100, (skillScores[tag] ?? 0) + 10);
        }

        const badges = new Set(progress.earnedBadges);
        if (completed.size >= 1) badges.add('first-lesson-loop');
        if (completed.size >= 6) badges.add('phase1-foundations-explorer');

        const { streakDays, lastActiveDate } = nextStreak(progress.lastActiveDate, progress.streakDays);
        const xpTotal = progress.xpTotal + xpDelta;
        const history: ActivityEvent[] = [{
          id: `evt-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'stage',
          title: `Completed ${stageKey.toUpperCase()} in ${lessonId}`,
          xpDelta,
          verifiedByFirebase: false,
        }, ...progress.activityHistory].slice(0, 30) as ActivityEvent[];

        return { result: { xpAwarded: xpDelta }, next: {
          currentModuleId: moduleId,
          currentLessonId: lessonId,
          stageProgressMap: updatedMap,
          completedLessonIds: Array.from(completed),
          xpTotal,
          level: Math.max(1, Math.floor(xpTotal / 250) + 1),
          streakDays,
          lastActiveDate,
          earnedBadges: Array.from(badges),
          skillScores,
          activityHistory: history,
        } };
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
        setProgress((prev) => ({ ...prev, weakSkillTags: res.data.weakTags }));
        return res.data;
      }

      return recordPractice((progress) => {
        const quiz = getQuizById(quizId);
        const key = getLocalAnswerKey(quizId);
        if (!quiz || !key) throw new Error('Quiz definition or answer key unavailable.');

        let correctCount = 0;
        const weakTagSet = new Set<string>();
        const feedback: QuizGradeResult['feedback'] = {};

        for (const q of quiz.questions) {
          const k = key.answers[q.id];
          const ok = answers[q.id] === k.correctIndex;
          if (ok) {
            correctCount += 1;
          } else {
            weakTagSet.add(q.skillTag);
          }
          feedback[q.id] = { correct: ok, correctIndex: k.correctIndex, explanation: k.explanation };
        }

        const score = Math.round((correctCount / quiz.questions.length) * 100);
        const passed = score >= quiz.passThreshold;
        const alreadyPassed = progress.passedQuizIds.includes(quizId);
        const xpAwarded = passed && !alreadyPassed ? quiz.xpReward : 0;
        const weakTags = Array.from(weakTagSet);

        const skillScores = { ...progress.skillScores };
        if (passed && !alreadyPassed) {
          for (const q of quiz.questions) {
            if (feedback[q.id]?.correct) {
              skillScores[q.skillTag] = Math.min(100, (skillScores[q.skillTag] ?? 0) + 15);
            }
          }
        }

        const { streakDays, lastActiveDate } = nextStreak(progress.lastActiveDate, progress.streakDays);
        const xpTotal = progress.xpTotal + xpAwarded;
        const passedQuizIds = passed && !alreadyPassed ? [...progress.passedQuizIds, quizId] : progress.passedQuizIds;

        const history: ActivityEvent[] = [
          {
            id: `evt-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'quiz' as const,
            title: `${quiz.title}: ${score}% (${passed ? 'Passed' : 'Retry'})`,
            xpDelta: xpAwarded,
            verifiedByFirebase: false,
          },
          ...progress.activityHistory,
        ].slice(0, 30);

        return { result: { score, passed, xpAwarded, weakTags, feedback }, next: {
          passedQuizIds,
          weakSkillTags: weakTags,
          xpTotal,
          level: Math.max(1, Math.floor(xpTotal / 250) + 1),
          streakDays,
          lastActiveDate,
          skillScores,
          activityHistory: history,
        } };
      });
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

      return recordPractice<{ passed: boolean; xpAwarded: number }>((progress) => {
        const passed = totalTests > 0 && passedTests >= totalTests;
        const alreadyPassed = progress.passedLabIds.includes(labId);
        const xpAwarded = passed && !alreadyPassed ? 75 : 0;
        if (passed) {
          const badges = new Set(progress.earnedBadges);
          const passedLabIds = alreadyPassed ? progress.passedLabIds : [...progress.passedLabIds, labId];
          if (passedLabIds.length >= 3) badges.add('pyodide-builder');
          const xpTotal = progress.xpTotal + xpAwarded;
          const { streakDays, lastActiveDate } = nextStreak(progress.lastActiveDate, progress.streakDays);

          const history: ActivityEvent[] = alreadyPassed
            ? progress.activityHistory
            : [
                {
                  id: `evt-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  type: 'lab' as const,
                  title: `Practice Lab Passed: ${labId}`,
                  xpDelta: xpAwarded,
                  verifiedByFirebase: false,
                },
                ...progress.activityHistory,
              ].slice(0, 30);

          return { result: { passed, xpAwarded }, next: {
            passedLabIds,
            earnedBadges: Array.from(badges),
            xpTotal,
            level: Math.max(1, Math.floor(xpTotal / 250) + 1),
            streakDays,
            lastActiveDate,
            activityHistory: history,
          } };
        }
        return { result: { passed, xpAwarded }, next: {} };
      });
    },
    [backendMode, fbUser, recordPractice]
  );

  const submitApplyTask = useCallback(
    async (lessonId: string, responseText: string, checkedCriteria: string[]) => {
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

      if (backendMode !== 'local_browser') throw new Error('Sign in to save your work.');
      const history: ActivityEvent[] = [
        {
          id: `evt-${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: 'apply' as const,
          title: `Submitted Apply scenario for ${lessonId}`,
          xpDelta: 0,
          verifiedByFirebase: false,
        },
        ...progress.activityHistory,
      ].slice(0, 30);

      persistLocal({
        ...progress,
        applySubmissions: { ...progress.applySubmissions, [lessonId]: submission },
        activityHistory: history,
      });
    },
    [backendMode, fbUser, persistLocal, progress]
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

      if (backendMode !== 'local_browser') throw new Error('Sign in to save your work.');
      persistLocal({
        ...progress,
        personalReflections: { ...progress.personalReflections, [lessonId]: reflectionText },
      });
    },
    [backendMode, fbUser, persistLocal, progress]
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

      if (backendMode !== 'local_browser') throw new Error('Sign in to save your work.');
      persistLocal({
        ...progress,
        notesByLesson: { ...progress.notesByLesson, [lessonId]: noteText },
      });
    },
    [backendMode, fbUser, persistLocal, progress]
  );

  const askTutor = useCallback(
    async (lessonId: string, lessonTitle: string, question: string, assistLang: 'en' | 'hinglish' | 'mr') => {
      if (backendMode === 'firebase_emulator' && fbUser && !firebasePracticeMode) {
        const { functions } = getFirebaseBridge();
        const fn = httpsCallable<
          { lessonId: string; lessonTitle: string; question: string; assistLang: 'en' | 'hinglish' | 'mr' },
          { mode: string; reply: string }
        >(functions, 'askLessonTutor');
        const res = await fn({ lessonId, lessonTitle, question, assistLang });
        return res.data;
      }

      const qLower = question.toLowerCase();
      if (qLower.includes('quiz answer') || qLower.includes('correct option')) {
        return {
          mode: 'local_simulation',
          reply:
            '[Simulated Tutor] I cannot reveal direct assessment answers—instead, share which concept or option confuses you and I will walk you through the reasoning!',
        };
      }

      let body = `Let's unpack "${lessonTitle}": start with the everyday input (what problem arrives?), then ask whether fixed rules, a learned ML/GenAI model, or an agent loop with tools fits best.`;
      if (qLower.includes('again') || qLower.includes('simpler') || qLower.includes('simple')) {
        body = `Simple analogy: Rules are like a strict train timetable; Machine Learning learns patterns from past journeys; Generative AI writes a new travel itinerary; an AI Agent actually checks live train status and books the ticket.`;
      } else if (qLower.includes('token')) {
        body = 'A token is a subword chunk (~3–4 English characters). Context limits count BOTH your input prompt and the model’s generated output.';
      } else if (qLower.includes('agent') || qLower.includes('react')) {
        body = 'An AI Agent runs a bounded Think → Act (Tool Call) → Observe loop until the goal completes or `max_steps` stops it safely.';
      } else if (qLower.includes('summary') || qLower.includes('revise')) {
        body = `Quick revision for "${lessonTitle}": review Stage 3 (Understand) definitions + Stage 8 (Reflect) flashcards, then test yourself in Stage 6.`;
      }

      const prefix =
        assistLang === 'hinglish'
          ? '[Simulated Tutor • Hinglish] '
          : assistLang === 'mr'
            ? '[Simulated Tutor • मराठी] '
            : '[Simulated Tutor] ';

      return { mode: 'local_simulation', reply: `${prefix}${body}` };
    },
    [backendMode, fbUser]
  );

  const resetLocalProgress = useCallback(() => {
    if (backendMode === 'local_browser') persistLocal(DEFAULT_PROGRESS);
  }, [backendMode, persistLocal]);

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
        resetLocalProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used within LearningProvider');
  return ctx;
}
