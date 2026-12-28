import { missingFirebaseKeys } from "./firebaseConfig";

export const env = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
};
const missing = missingFirebaseKeys(env);
export const firebaseReady = missing.length === 0;
if (!firebaseReady && import.meta.env.DEV)
  console.warn("Firebase disabled. Missing configuration", missing);
