import { app } from "./firebaseApp";
import { doc, getFirestore, onSnapshot } from "firebase/firestore";
export const db = app ? getFirestore(app) : null;
export function database() {
  if (!db) throw new Error("Database unavailable. Please try again later.");
  return db;
}

export function watchAdmin(uid, onChange, onError) {
  return onSnapshot(
    doc(database(), "admins", uid),
    { includeMetadataChanges: true },
    onChange,
    onError,
  );
}
