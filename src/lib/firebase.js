import { initializeApp } from "firebase/app";
import { initializeAuth, browserSessionPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { missingFirebaseKeys } from "./firebaseConfig";

const env = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
};
const missing = missingFirebaseKeys(env);
export const firebaseReady = missing.length === 0;
if (!firebaseReady && import.meta.env.DEV)
  console.warn("Firebase disabled. Missing configuration", missing);
const app = firebaseReady
  ? initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY.trim(),
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN.trim(),
      projectId: env.VITE_FIREBASE_PROJECT_ID.trim(),
      appId: env.VITE_FIREBASE_APP_ID.trim(),
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    })
  : null;

// Do not persist customer enquiries in IndexedDB on shared devices.
export const auth = app
  ? initializeAuth(app, { persistence: browserSessionPersistence })
  : null;
export const db = app ? getFirestore(app) : null;
export function database() {
  if (!db) throw new Error("Database unavailable. Please try again later.");
  return db;
}
