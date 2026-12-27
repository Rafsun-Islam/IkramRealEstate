import { readPage } from "./readPage";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { database } from "../lib/firebase";

const messagesCollection = () => collection(database(), "messages");

export const createContactMessage = async (messageData) => {
  const documentRef = await addDoc(messagesCollection(), {
    ...messageData,
    status: "unread",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return documentRef.id;
};

export const getContactMessages = async ({ pageSize = 20, lastDoc } = {}) => {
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
