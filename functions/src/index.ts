import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import {
  FunctionError,
  handleAskLessonTutor,
  handleCompleteLessonStage,
  handleSubmitLabPass,
  handleSubmitQuizAttempt,
  type StoreAdapter,
} from './handlers';

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

const firestoreStore: StoreAdapter = {
  async getDoc(path) {
    const snap = await db.doc(path).get();
    return { exists: snap.exists, data: () => snap.data() };
  },
  async addDoc(collectionPath, data) {
    await db.collection(collectionPath).add(data);
  },
  async hasPassedAttempt(collectionPath, uid, idField, targetId) {
    const q = await db
      .collection(collectionPath)
      .where('uid', '==', uid)
      .where(idField, '==', targetId)
      .where('passed', '==', true)
      .limit(1)
      .get();
    return !q.empty;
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
    return admin.firestore.FieldValue.serverTimestamp();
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
