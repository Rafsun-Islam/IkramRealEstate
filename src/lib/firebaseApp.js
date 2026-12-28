import { initializeApp } from "firebase/app";
import { env, firebaseReady } from "./clientConfig";
export const app = firebaseReady
  ? initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY.trim(),
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN.trim(),
      projectId: env.VITE_FIREBASE_PROJECT_ID.trim(),
      appId: env.VITE_FIREBASE_APP_ID.trim(),
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    })
  : null;
