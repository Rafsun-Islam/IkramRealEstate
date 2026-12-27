import { readPage } from "./readPage";
import { collection } from "firebase/firestore";
import { database } from "../lib/firebase";
import { mediaRequest, uploadImageToCloudinary } from "../lib/cloudinary";

const galleryCollection = () => collection(database(), "gallery");

export const getGalleryImages = async ({ pageSize = 12, lastDoc } = {}) => {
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
