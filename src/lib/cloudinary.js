import { auth } from "./firebase";

export async function mediaRequest(action, payload = {}) {
  if (!auth?.currentUser) throw new Error("Sign in to manage images.");
  const token = await auth.currentUser.getIdToken();
  const response = await fetch("/api/media", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + token,
    },
    body: JSON.stringify({ action, ...payload }),
    redirect: "error",
    signal: AbortSignal.timeout(45000),
  });
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(
      "The media API is unavailable. Check the server deployment.",
    );
  }
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.error || "Could not complete the media request.");
  return result;
}

export async function uploadImageToCloudinary(file, kind) {
  if (file?.type !== "image/webp" || file.size > 3145728)
    throw new Error("Choose an optimized WebP image up to 3 MB.");
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () =>
      reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
  return mediaRequest("upload", { data, kind });
}

export function cleanupNotice(result) {
  return [
    result.pending
      ? "Cloudinary cleanup is pending. Use Finish cleanup in Gallery."
      : "",
    result.manual
      ? "Some older images could not be verified and were left in storage."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
}
