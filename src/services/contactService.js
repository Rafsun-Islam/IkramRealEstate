import { readPage, readFilteredPage } from "./readPage";
import {
  collection,
  where,
  query,
  getCountFromServer,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { database } from "../lib/firebase";

const messagesCollection = () => collection(database(), "messages");

export const getContactMessages = async ({
  pageSize = 20,
  lastDoc,
  status = "all",
} = {}) => {
  if (status !== "all")
    return readFilteredPage(
      query(messagesCollection(), where("status", "==", status)),
      pageSize,
      lastDoc,
    );
  return readPage(messagesCollection(), pageSize, lastDoc);
};

export const updateMessageStatus = async (messageId, status) => {
  const messageRef = doc(database(), "messages", messageId);

  await updateDoc(messageRef, {
    status,
    updatedAt: serverTimestamp(),
  });
};

export const deleteContactMessage = async (messageId) => {
  const messageRef = doc(database(), "messages", messageId);
  await deleteDoc(messageRef);
};

export async function getInboxCounts() {
  const source = messagesCollection();
  const [total, unread] = await Promise.all([
    getCountFromServer(source),
    getCountFromServer(query(source, where("status", "==", "unread"))),
  ]);
  return { total: total.data().count, unread: unread.data().count };
}
