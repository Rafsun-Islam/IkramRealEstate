import { readPage } from "./readPage";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { database } from "../lib/firebase";
import { uploadImageToCloudinary } from "../lib/cloudinary";

const galleryCollection = () => collection(database(), "gallery");

export const getGalleryImages = async ({ pageSize = 12, lastDoc } = {}) => {
  return readPage(galleryCollection(), pageSize, lastDoc);
};

export const createGalleryImage = async (imageData) => {
  const documentRef = await addDoc(galleryCollection(), {
    ...imageData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return documentRef.id;
};

export const deleteGalleryImage = async (imageId) => {
  const imageRef = doc(database(), "gallery", imageId);
  await deleteDoc(imageRef);
};

export const uploadGalleryImage = async (file, category = "General") => {
  const uploadedImage = await uploadImageToCloudinary(file, "gallery");

  const imagePayload = {
    title: file.name.replace(/\.[^/.]+$/, ""),
    category,
    url: uploadedImage.url,
    publicId: uploadedImage.publicId,
    width: uploadedImage.width,
    height: uploadedImage.height,
    format: uploadedImage.format,
    bytes: uploadedImage.bytes,
  };

  const id = await createGalleryImage(imagePayload);

  return {
    id,
    ...imagePayload,
  };
};
