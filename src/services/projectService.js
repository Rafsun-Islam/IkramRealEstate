import { readPage } from "./readPage";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit as firestoreLimit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { database } from "../lib/firebase";

import { uploadImageToCloudinary } from "../lib/cloudinary";

const projectsCollection = () => collection(database(), "projects");

export const getProjects = async ({ pageSize = 12, lastDoc } = {}) => {
  return readPage(projectsCollection(), pageSize, lastDoc);
};

export const getProjectById = async (projectId) => {
  const projectRef = doc(database(), "projects", projectId);
  const snapshot = await getDocFromServer(projectRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
};

export const createProject = async (projectData) => {
  const documentRef = await addDoc(projectsCollection(), {
    ...projectData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return documentRef.id;
};

export const updateProject = async (projectId, projectData) => {
  const projectRef = doc(database(), "projects", projectId);

  await updateDoc(projectRef, {
    ...projectData,
    updatedAt: serverTimestamp(),
  });
};

export const deleteProject = async (projectId) => {
  const projectRef = doc(database(), "projects", projectId);
  await deleteDoc(projectRef);
};

export const uploadProjectImages = async (optimizedImages, slug) => {
  if (!optimizedImages.length) {
    return {
      coverImage: "",
      images: [],
    };
  }

  const uploadedImages = await Promise.all(
    optimizedImages.map(async (image) => {
      const uploadedImage = await uploadImageToCloudinary(
        image.file,
        `projects/${slug || "project"}`,
      );

      return {
        ...uploadedImage,
        alt: image.originalName,
        isCover: Boolean(image.isCover),
      };
    }),
  );

  const coverImage =
    uploadedImages.find((image) => image.isCover)?.url ||
    uploadedImages[0]?.url ||
    "";

  return {
    coverImage,
    images: uploadedImages,
  };
};

async function findProjectsBySlug(slug) {
  const projectsQuery = query(
    projectsCollection(),
    where("slug", "==", slug),
    firestoreLimit(2),
  );
  return getDocsFromServer(projectsQuery);
}

export async function isProjectSlugAvailable(slug, id) {
  const snapshot = await findProjectsBySlug(slug);
  return snapshot.docs.every((item) => item.id === id);
}

export const getProjectBySlug = async (slug) => {
  const snapshot = await findProjectsBySlug(slug);
  if (snapshot.size > 1) throw new Error("Multiple projects share this URL.");

  if (snapshot.empty) {
    return null;
  }

  const projectDoc = snapshot.docs[0];

  return {
    ...projectDoc.data(),
    id: projectDoc.id,
  };
};

export const getFeaturedProjects = async (limitCount = 3) => {
  const projectsQuery = query(
    projectsCollection(),
    orderBy("createdAt", "desc"),
    firestoreLimit(limitCount),
  );

  const snapshot = await getDocsFromServer(projectsQuery);

  return snapshot.docs.map((document) => ({
    ...document.data(),
    id: document.id,
  }));
};

// Load the complete set of filter options only when the visitor uses the finder.
export async function getProjectCatalog() {
  const snapshot = await getDocsFromServer(
    query(projectsCollection(), orderBy("createdAt", "desc")),
  );
  return snapshot.docs.map((item) => ({ ...item.data(), id: item.id }));
}
