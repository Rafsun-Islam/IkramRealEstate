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

export const createContactMessage = async (
  { name, phone, email, subject, message },
  website,
) => {
  const response = await fetch("/api/enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, phone, email, subject, message, website }),
    signal: AbortSignal.timeout(20000),
  });
  if (response.status === 429) {
    const minutes = Math.max(
      1,
      Math.ceil(Number(response.headers.get("Retry-After")) / 60) || 1,
    );
    return (
      "Too many enquiries. Please try again in " +
      minutes +
      (minutes === 1 ? " minute" : " minutes") +
      " or call us directly."
    );
  }
  if (response.status === 400)
    return "Please check your contact details and message, then try again.";
  if (!response.ok || (await response.json()).ok !== true)
    throw new Error("Enquiry unavailable");
};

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
