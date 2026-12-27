import { readPage, readFilteredPage } from "./readPage";
import {
  collection,
  getDocsFromServer,
  query,
  limit,
  orderBy,
  startAfter,
  where,
} from "firebase/firestore";
import { database } from "../lib/firebase";
import { mediaRequest, uploadImageToCloudinary } from "../lib/cloudinary";

const galleryCollection = () => collection(database(), "gallery");

export const getGalleryImages = async ({
  pageSize = 12,
  lastDoc,
  category = "All",
} = {}) => {
  if (category !== "All")
    return readFilteredPage(
      query(galleryCollection(), where("category", "==", category)),
      pageSize,
      lastDoc,
    );
  return readPage(galleryCollection(), pageSize, lastDoc);
};

export const deleteGalleryImage = (image) =>
  mediaRequest("delete", {
    kind: "gallery",
    id: image.id,
    version: image.updatedAt,
  });
export async function uploadGalleryImage(file, category = "General") {
  const { uploadId } = await uploadImageToCloudinary(file, "gallery");
  return mediaRequest("publishGallery", {
    uploadId,
    title: file.name.replace(/\.[^/.]+$/, ""),
    category,
  });
}

// Skip an entire category at each cursor instead of downloading every photo to build the filters.
export async function getGalleryCategories() {
  const categories = [];
  let cursor = "";
  for (;;) {
    const snap = await getDocsFromServer(
      query(
        galleryCollection(),
        orderBy("category"),
        startAfter(cursor),
        limit(1),
      ),
    );
    const next = snap.docs[0]?.get("category");
    if (typeof next !== "string" || next === cursor) break;
    categories.push(next);
    cursor = next;
  }
  return categories;
}
