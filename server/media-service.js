import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import {
  check,
  decodePhoto,
  managedId,
  ownedPhoto,
  prefix,
  projectFields,
  recordId,
  references,
  titleText,
} from "./media-policy.js";

const day = 86400000;
const jobs = (db) => db.collection("mediaJobs");

async function stage({ db, uploader, name }, owner, body) {
  const kind = body.kind;
  check(["gallery", "projects"].includes(kind));
  const bytes = decodePhoto(body.data);
  const id = prefix + kind + "/" + randomUUID();
  const job = jobs(db).doc();
  // An interrupted request still leaves a record for later cleanup.
  await job.create({
    cloud: name,
    owner,
    kind,
    publicId: id,
    due: Date.now() + day,
  });
  const result = await uploader.upload(
    "data:image/webp;base64," + bytes.toString("base64"),
    {
      public_id: id,
      resource_type: "image",
      type: "upload",
      overwrite: false,
      allowed_formats: ["webp"],
      timeout: 20000,
    },
  );
  const photo = {
    publicId: id,
    url: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
  check(
    result.public_id === id &&
      ownedPhoto(photo, name) &&
      photo.format === "webp" &&
      photo.width > 0 &&
      photo.height > 0 &&
      photo.width <= 1600 &&
      photo.height <= 1600 &&
      photo.bytes > 0 &&
      photo.bytes <= 3145728,
    "Unsupported image dimensions or format.",
  );
  await job.update({ photo });
  return { uploadId: job.id, ...photo };
}

async function consume(tx, db, owner, kind, id, name) {
  const ref = jobs(db).doc(recordId(id));
  const item = (await tx.get(ref)).data();
  check(
    item?.owner === owner &&
      item.cloud === name &&
      item.kind === kind &&
      item.photo &&
      item.due > Date.now() &&
      !item.deleting,
    "Upload expired. Please select the file again.",
    409,
  );
  return { ref, photo: item.photo };
}

async function publishGallery({ db, name }, owner, body) {
  const ref = db.collection("gallery").doc();
  await db.runTransaction(async (tx) => {
    const upload = await consume(tx, db, owner, "gallery", body.uploadId, name);
    tx.create(ref, {
      ...upload.photo,
      category: titleText(body.category, 80),
      title: titleText(body.title, 250),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    tx.delete(upload.ref);
  });
  return { id: ref.id };
}

async function prepareProject(tx, db, owner, ref, stored, data, name) {
  const fields = projectFields(data);
  // Reading the same document serializes competing claims even for a brand new URL.
  const claim = db.collection("projectSlugs").doc(fields.slug);
  const ownerId = (await tx.get(claim)).get("projectId");
  check(!ownerId || ownerId === ref.id, "Another project uses this URL.", 409);
  const matches = await tx.get(
    db.collection("projects").where("slug", "==", fields.slug).limit(2),
  );
  check(
    matches.docs.every((d) => d.id === ref.id),
    "Another project uses this URL.",
    409,
  );
  const uploads = [];
  const images = [];
  for (const item of data.images) {
    check(item && typeof item.url === "string");
    let photo;
    if (item.uploadId) {
      const upload = await consume(
        tx,
        db,
        owner,
        "projects",
        item.uploadId,
        name,
      );
      uploads.push(upload.ref);
      photo = {
        ...upload.photo,
        alt: typeof item.alt === "string" ? item.alt.slice(0, 200) : "",
      };
    } else {
      photo = stored?.images?.find((old) => old.url === item.url);
    }
    check(
      photo &&
        photo.url === item.url &&
        !images.some((img) => img.url === photo.url),
      "Project images changed. Reload and try again.",
      409,
    );
    images.push({ ...photo, isCover: photo.url === data.coverImage });
  }
  const coverImage = data.coverImage || "";
  check(
    images.length
      ? images.some((img) => img.isCover)
      : !coverImage || coverImage === stored?.coverImage,
    "Choose a valid cover image.",
  );
  tx.set(claim, { projectId: ref.id });
  for (const upload of uploads) tx.delete(upload);
  return {
    ...fields,
    images,
    coverImage,
    updatedAt: FieldValue.serverTimestamp(),
  };
}

// Never accept a client-provided deletion target. Derive it from the saved record.
async function mutate(deps, owner, body) {
  const { db, name } = deps;
  const deleting = body.action === "delete";
  const kind = deleting ? body.kind : "projects";
  check(["gallery", "projects"].includes(kind));
  if (deleting) recordId(body.id);
  const group = db.collection(kind);
  const ref = body.id ? group.doc(recordId(body.id)) : group.doc();
  const outcome = await db.runTransaction(async (tx) => {
    const stored = body.id ? (await tx.get(ref)).data() : null;
    check(!body.id || stored, "Record not found. Refresh this page.", 404);
    if (stored) {
      const version = stored.updatedAt;
      check(
        (version?.seconds ?? null) === (body.version?.seconds ?? null) &&
          (version?.nanoseconds ?? null) ===
            (body.version?.nanoseconds ?? null),
        "This record changed. Refresh before saving.",
        409,
      );
    }
    const oldClaim =
      kind === "projects" &&
      typeof stored?.slug === "string" &&
      /^[a-z0-9]+(-[a-z0-9]+)*$/.test(stored.slug) &&
      (deleting || stored.slug !== String(body.project?.slug ?? "").trim())
        ? await tx.get(db.collection("projectSlugs").doc(stored.slug))
        : null;
    const next = deleting
      ? null
      : await prepareProject(tx, db, owner, ref, stored, body.project, name);
    if (oldClaim?.get("projectId") === ref.id) tx.delete(oldClaim.ref);
    if (deleting) tx.delete(ref);
    else if (stored)
      tx.update(ref, {
        ...next,
        ...(!stored.createdAt?.toMillis
          ? { createdAt: FieldValue.serverTimestamp() }
          : {}),
      });
    else tx.create(ref, { ...next, createdAt: FieldValue.serverTimestamp() });
    const former = kind === "gallery" ? [stored] : stored?.images || [];
    const queued = [];
    let manual = 0;
    for (const image of former) {
      if (next?.images.some((newPhoto) => newPhoto.url === image.url)) continue;
      if (!ownedPhoto(image, name)) {
        manual++;
        continue;
      }
      const job = jobs(db).doc();
      tx.create(job, {
        cloud: name,
        publicId: image.publicId,
        due: Date.now(),
      });
      queued.push(job.id);
    }
    return { queued, manual };
  });
  const pending = outcome.queued.length;
  let remaining = pending;
  if (pending) {
    try {
      const result = await cleanup(deps, outcome.queued.slice(0, 8));
      remaining -= result.finished;
    } catch {
      console.warn("Media cleanup deferred");
    }
  }
  return { id: ref.id, pending: remaining, manual: outcome.manual };
}

async function hasRetries(db) {
  return !(await jobs(db).where("deleting", "==", true).limit(1).get()).empty;
}

async function cleanup({ db, uploader, name }, ids) {
  const refs = ids
    ? ids.map((id) => jobs(db).doc(id))
    : (
        await jobs(db)
          .where("due", "<=", Date.now())
          .orderBy("due")
          .limit(8)
          .get()
      ).docs.map((d) => d.ref);
  if (!refs.length)
    return {
      finished: 0,
      pending: await hasRetries(db),
    };
  const claimed = await db.runTransaction(async (tx) => {
    const docs = await tx.getAll(...refs);
    return docs
      .filter(
        (doc) =>
          doc.exists &&
          doc.get("cloud") === name &&
          doc.get("due") <= Date.now() &&
          managedId(doc.get("publicId")),
      )
      .map((doc) => {
        tx.update(doc.ref, { deleting: true, due: Date.now() + 120000 });
        return { ref: doc.ref, id: doc.get("publicId") };
      });
  });
  if (!claimed.length) return { finished: 0, pending: true };
  // Read both public collections once per batch, including legacy cover and gallery fields.
  const records = (
    await Promise.all(
      ["projects", "gallery"].map((c) =>
        db
          .collection(c)
          .select("publicId", "url", "images", "image", "coverImage", "gallery")
          .get(),
      ),
    )
  ).flatMap((snap) => snap.docs.map((doc) => doc.data()));
  async function remove({ ref, id }) {
    if (!records.some((data) => references(data, id))) {
      const result = await uploader.destroy(id, {
        resource_type: "image",
        type: "upload",
        invalidate: true,
        timeout: 5000,
      });
      check(
        ["ok", "not found"].includes(result.result),
        "Removal pending.",
        502,
      );
    }
    await ref.delete();
  }
  let finished = 0;
  for (let n = 0; n < claimed.length; n += 4) {
    const batch = await Promise.allSettled(claimed.slice(n, n + 4).map(remove));
    finished += batch.filter((r) => r.status === "fulfilled").length;
  }
  const more = !(await jobs(db).where("due", "<=", Date.now()).limit(1).get())
    .empty;
  return {
    finished,
    more,
    pending: more || finished < refs.length || (await hasRetries(db)),
  };
}

// Bound each invocation. Failed jobs retain their two-minute retry delay.
export async function runCleanup(deps) {
  const deadline = Date.now() + 16000;
  let finished = 0;
  for (let i = 0; i < 5; i++) {
    const batch = await cleanup(deps);
    finished += batch.finished;
    if (!batch.more || !batch.finished || Date.now() >= deadline)
      return { finished, pending: batch.pending };
  }
  return { finished, pending: true };
}

export async function handleMedia(deps, owner, body) {
  switch (body.action) {
    case "upload":
      return stage(deps, owner, body);
    case "publishGallery":
      return publishGallery(deps, owner, body);
    case "saveProject":
    case "delete":
      return mutate(deps, owner, body);
    case "cleanup":
      return runCleanup(deps);
    default:
      check(false);
  }
}
