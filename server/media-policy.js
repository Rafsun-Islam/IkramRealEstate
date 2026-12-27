import { Buffer } from "node:buffer";

export class MediaError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function check(ok, message = "Invalid media request.", status = 400) {
  if (!ok) throw new MediaError(status, message);
}
export function recordId(id) {
  check(typeof id === "string" && /^[\w-]{1,200}$/.test(id));
  return id;
}

export const prefix = "ikram-real-estate/";
export function managedId(id) {
  return (
    typeof id === "string" &&
    /^ikram-real-estate\/(?:projects|gallery)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/.test(
      id,
    )
  );
}

export function decodePhoto(input) {
  check(
    typeof input === "string" && input.length <= 4194304,
    "Choose an optimized image under 3 MB.",
    413,
  );
  const data = Buffer.from(input, "base64");
  check(
    data.length > 20 &&
      data.toString("base64") === input &&
      data.toString("ascii", 0, 4) === "RIFF" &&
      data.toString("ascii", 8, 12) === "WEBP" &&
      data.readUInt32LE(4) + 8 === data.length &&
      ["VP8 ", "VP8L", "VP8X"].includes(data.toString("ascii", 12, 16)),
    "Please select a valid WebP image.",
  );
  return data;
}

export function titleText(value, max) {
  check(
    typeof value === "string" && value.trim().length > 0 && value.length <= max,
    "Missing or invalid text.",
  );
  return value.trim();
}
export function projectFields(data) {
  check(data && typeof data === "object");
  const limits = {
    title: 160,
    slug: 200,
    location: 200,
    type: 100,
    price: 150,
    size: 150,
    beds: 60,
    baths: 60,
    parking: 150,
    completion: 100,
    description: 5000,
    overview: 20000,
  };
  const clean = {};
  for (const [key, max] of Object.entries(limits)) {
    const text = data[key];
    check(
      typeof text === "string" && text.length <= max,
      "Invalid project field: " + key,
    );
    clean[key] = text.trim();
  }
  check(
    clean.title && clean.location && clean.type && clean.description,
    "Complete all required fields.",
  );
  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(clean.slug), "Invalid project URL.");
  check(["ongoing", "available", "upcoming"].includes(data.status));
  clean.status = data.status;
  clean.statusText = data.status[0].toUpperCase() + data.status.slice(1);
  for (const key of ["features", "amenities"]) {
    check(
      Array.isArray(data[key]) && data[key].length <= 100,
      "Use up to 100 entries per list.",
    );
    clean[key] = data[key].map((value) => titleText(value, 500));
  }
  check(
    Array.isArray(data.images) && data.images.length <= 40,
    "Use up to 40 images per project.",
  );
  return clean;
}

// Only assets whose stored delivery URL matches this account and ID can be removed.
export function ownedPhoto(image, cloud) {
  if (!managedId(image?.publicId) || typeof image.url !== "string")
    return false;
  const base = "https://res.cloudinary.com/" + cloud + "/image/upload/";
  if (!image.url.startsWith(base)) return false;
  return (
    image.url
      .slice(base.length)
      .replace(/^v\d+\//, "")
      .replace(/\.(webp|jpg|jpeg|png|avif)$/i, "") === image.publicId
  );
}
export function references(value, publicId) {
  if (typeof value === "string") {
    try {
      return decodeURIComponent(value).includes(publicId);
    } catch {
      return true;
    }
  }
  return (
    value &&
    typeof value === "object" &&
    Object.values(value).some((child) => references(child, publicId))
  );
}
