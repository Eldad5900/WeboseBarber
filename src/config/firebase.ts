import { initializeApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredKeys: Array<keyof typeof firebaseConfig> = [
  'apiKey',
  'authDomain',
  'projectId',
  'appId',
];

const missingKeys = requiredKeys.filter((key) => !firebaseConfig[key]);

let initError: string | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

if (missingKeys.length > 0) {
  initError = `Missing Firebase env vars: ${missingKeys.join(', ')}`;
} else {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error: unknown) {
    initError = error instanceof Error ? error.message : 'Failed to initialize Firebase.';
  }
}

export const isFirebaseConfigured = initError === null;
export const firebaseConfigError = initError;
export { db, auth };

export function requireDb(): Firestore {
  if (!db) {
    throw new Error(firebaseConfigError ?? 'Firebase Firestore is not configured.');
  }

  return db;
}

export function requireAuth(): Auth {
  if (!auth) {
    throw new Error(firebaseConfigError ?? 'Firebase Auth is not configured.');
  }

  return auth;
}
