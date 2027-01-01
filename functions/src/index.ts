import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import {
  FunctionError,
  handleAskLessonTutor,
  handleCompleteLessonStage,
  handleIssueCourseCertificate,
  handleSubmitLabPass,
  handleSubmitQuizAttempt,
  type StoreAdapter,
} from './handlers';

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

const firestoreStore: StoreAdapter = {
  async getDoc(path) {
    const snap = await db.doc(path).get();
    return { exists: snap.exists, data: () => snap.data() };
  },
  runTransaction(fn) {
    return db.runTransaction((tx) =>
      fn({
        async get(path) {
          const snap = await tx.get(db.doc(path));
          return { exists: snap.exists, data: () => snap.data() };
        },
        set(path, data, merge = false) {
          tx.set(db.doc(path), data, { merge });
        },
      })
    );
  },
  serverTimestamp() {
    return FieldValue.serverTimestamp();
  },
};

function wrap<T>(fn: () => Promise<T>): Promise<T> {
  return fn().catch((err) => {
    if (err instanceof FunctionError) {
      throw new HttpsError(err.code, err.message);
    }
    throw err;
  });
}

export const completeLessonStage = onCall((request) =>
  wrap(() => handleCompleteLessonStage(request.auth?.uid ?? null, request.data, firestoreStore))
);

export const submitQuizAttempt = onCall((request) =>
  wrap(() => handleSubmitQuizAttempt(request.auth?.uid ?? null, request.data, firestoreStore))
);

export const submitLabPass = onCall((request) =>
  wrap(() => handleSubmitLabPass(request.auth?.uid ?? null, request.data, firestoreStore))
);

export const askLessonTutor = onCall((request) =>
  wrap(() =>
    handleAskLessonTutor(
      request.auth?.uid ?? null,
      request.data,
      firestoreStore,
      process.env.GEMINI_API_KEY
    )
  )
);

function certificatePolicy() {
  const emulator = process.env.FUNCTIONS_EMULATOR === 'true';
  if (!emulator && process.env.CERTIFICATE_ISSUANCE_ENABLED !== 'true') return undefined;
  const configured = process.env.CERTIFICATE_VERIFICATION_BASE_URL || (emulator ? 'http://localhost:5173/verify' : '');
  try {
    const url = new URL(configured);
    if (url.username || url.password || url.search || url.hash || url.href.length > 170) return undefined;
    if (url.protocol === 'https:' || (emulator && url.protocol === 'http:')) return { verificationBase: url.href, mode: emulator ? 'emulator' as const : 'official' as const };
  } catch {
    return undefined;
  }
  return undefined;
}

export const issueCourseCertificate = onCall((request) =>
  wrap(() => handleIssueCourseCertificate(request.auth?.uid ?? null, request.data, firestoreStore, certificatePolicy()))
);
