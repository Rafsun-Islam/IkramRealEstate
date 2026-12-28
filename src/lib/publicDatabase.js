import {
  getFirestore,
  getDocs,
  query,
  orderBy,
  startAfter,
  limit,
} from "firebase/firestore/lite";
import { app } from "./firebaseApp";
import { createPager } from "../services/pagination";

const publicDb = app ? getFirestore(app) : null;
export function database() {
  if (!publicDb)
    throw new Error("Database unavailable. Please try again later.");
  return publicDb;
}
export const { readPage, readFilteredPage } = createPager({
  getDocs,
  query,
  orderBy,
  startAfter,
  limit,
});
