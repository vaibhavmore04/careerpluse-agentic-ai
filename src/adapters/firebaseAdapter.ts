import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator, type Functions } from 'firebase/functions';
import { getStorage, connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';

export interface HostFirebaseBridge {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  functions: Functions;
  storage: FirebaseStorage;
}

let cachedBridge: HostFirebaseBridge | null = null;
let emulatorsConnected = false;
const emulatorHost = import.meta.env.VITE_FIREBASE_EMULATOR_HOST || '127.0.0.1';

export const firebaseCloudConfigured =
  import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'true' &&
  Boolean(import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_API_KEY !== 'demo-api-key');
export const firebasePracticeMode =
  import.meta.env.VITE_FIREBASE_PROGRESS_MODE === 'practice' ||
  (firebaseCloudConfigured && import.meta.env.VITE_FIREBASE_PROGRESS_MODE !== 'verified');

export const certificateIssuanceAvailable = !firebasePracticeMode && (
  (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') ||
  (firebaseCloudConfigured && import.meta.env.VITE_CERTIFICATE_ISSUANCE_ENABLED === 'true')
);

/**
 * Modular Firebase adapter supporting either:
 * 1. An injected host FirebaseApp from CareerPluse (`careerpluse.in`) during future integration
 * 2. Standalone local/dev initialization + Firebase Emulator Suite connection
 */
export function getFirebaseBridge(hostBridge?: HostFirebaseBridge): HostFirebaseBridge {
  if (hostBridge) {
    cachedBridge = hostBridge;
    return cachedBridge;
  }
  if (cachedBridge) return cachedBridge;

  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo-api-key',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'careerpluse-agentic-ai-dev.firebaseapp.com',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'careerpluse-agentic-ai-dev',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'careerpluse-agentic-ai-dev.appspot.com',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:000000000000:web:0000000000000000000000',
  };

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const functions = getFunctions(app);
  const storage = getStorage(app);

  const useEmulators = import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

  if (useEmulators && !emulatorsConnected) {
    try {
      connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
      connectFirestoreEmulator(firestore, emulatorHost, 8080);
      connectFunctionsEmulator(functions, emulatorHost, 5001);
      connectStorageEmulator(storage, emulatorHost, 9199);
      emulatorsConnected = true;
    } catch {
      // Already connected during Vite HMR reload
    }
  }

  cachedBridge = { app, auth, firestore, functions, storage };
  return cachedBridge;
}

export async function probeFirebaseEmulator(): Promise<boolean> {
  if (import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'true') return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const res = await fetch(`http://${emulatorHost}:8080/`, { signal: controller.signal });
    clearTimeout(timer);
    return res.ok || res.status === 404 || res.status === 200;
  } catch {
    return false;
  }
}
