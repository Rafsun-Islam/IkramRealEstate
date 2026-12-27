import { env } from "node:process";
import { cert, initializeApp, getApps } from "firebase-admin/app";

export function firebaseAdmin() {
  const existing = getApps().find((app) => app.name === "ikram");
  if (existing) return existing;
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON || "null");
  if (
    !account?.project_id ||
    account.project_id !== env.VITE_FIREBASE_PROJECT_ID
  )
    throw new Error("Firebase configuration unavailable");
  return initializeApp(
    { credential: cert(account), projectId: account.project_id },
    "ikram",
  );
}
