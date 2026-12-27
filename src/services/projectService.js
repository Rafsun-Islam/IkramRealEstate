import { readPage } from "./readPage";
import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit as firestoreLimit,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { database } from "../lib/firebase";

import { mediaRequest, uploadImageToCloudinary } from "../lib/cloudinary";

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

export const saveProject = (id, project, version) =>
  mediaRequest("saveProject", { id, project, version });
export const deleteProject = (project) =>
  mediaRequest("delete", {
    id: project.id,
    kind: "projects",
    version: project.updatedAt,
  });
export async function uploadProjectImages(selected, onProgress) {
  const images = [];
  for (const item of selected) {
    onProgress(images.length + 1, selected.length);
    const photo = await uploadImageToCloudinary(item.file, "projects");
    images.push({ ...photo, alt: item.originalName, isCover: item.isCover });
  }
  return {
    images,
    coverImage: images.find((img) => img.isCover)?.url || images[0]?.url || "",
  };
}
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

export const getFeaturedProjects = async (limitCount = 3, ids = []) => {
  if (ids.some(Boolean)) {
    const selected = await Promise.all(
      ids.map((id) => (id ? getProjectById(id) : null)),
    );
    if (selected.every(Boolean)) return selected;
    const recent = (await getFeaturedProjects(limitCount)).filter(
      (item) => !ids.includes(item.id),
    );
    return selected.map((item) => item ?? recent.shift()).filter(Boolean);
  }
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

// The admin list must include older documents without createdAt, which orderBy excludes.
export async function getProjectInventory() {
  const snapshot = await getDocsFromServer(projectsCollection());
  const rows = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }));
  const slugs = new Map();
  for (const row of rows) slugs.set(row.slug, (slugs.get(row.slug) ?? 0) + 1);
  return rows
    .map((row) => {
      const issues = [];
      if (
        typeof row.slug !== "string" ||
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.slug)
      )
        issues.push("Invalid project URL");
      else if (slugs.get(row.slug) > 1) issues.push("Duplicate project URL");
      if (!row.createdAt?.toMillis || !row.updatedAt?.toMillis)
        issues.push("Missing date");
      return { ...row, issues };
    })
    .sort(
      (a, b) =>
        Number(!!b.issues.length) - Number(!!a.issues.length) ||
        (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
}
