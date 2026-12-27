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
  startAfter,
} from "firebase/firestore";
import { database } from "../lib/firebase";

import { uploadImageToCloudinary } from "../lib/cloudinary";

const projectsCollection = () => collection(database(), "projects");

export const getProjects = async ({ pageSize = 12, lastDoc } = {}) => {
  let q = query(
    projectsCollection(),
    orderBy("createdAt", "desc"),
    firestoreLimit(pageSize),
  );
  if (lastDoc)
    q = query(
      projectsCollection(),
      orderBy("createdAt", "desc"),
      startAfter(lastDoc),
      firestoreLimit(pageSize),
    );

  const snapshot = await getDocsFromServer(q);

  return {
    items: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
  };
};

export const getProjectById = async (projectId) => {
  const projectRef = doc(database(), "projects", projectId);
  const snapshot = await getDocFromServer(projectRef);

  if (!snapshot.exists()) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data(),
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

export const getProjectBySlug = async (slug) => {
  const projectsQuery = query(
    projectsCollection(),
    where("slug", "==", slug),
    firestoreLimit(1),
  );

  const snapshot = await getDocsFromServer(projectsQuery);

  if (snapshot.empty) {
    return null;
  }

  const projectDoc = snapshot.docs[0];

  return {
    id: projectDoc.id,
    ...projectDoc.data(),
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
    id: document.id,
    ...document.data(),
  }));
};

// Load the complete set of filter options only when the visitor uses the finder.
export async function getProjectCatalog() {
  const snapshot = await getDocsFromServer(
    query(projectsCollection(), orderBy("createdAt", "desc")),
  );
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}
