import {
  collection,
  getDocsFromServer,
  limit,
  orderBy,
  query,
} from "firebase/firestore";
import { database } from "../lib/firebase";

async function recent(name) {
  const snapshot = await getDocsFromServer(
    query(collection(database(), name), orderBy("createdAt", "desc"), limit(4)),
  );
  return snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
}
export const getRecentMessages = () => recent("messages");
export const getRecentProjects = () => recent("projects");
