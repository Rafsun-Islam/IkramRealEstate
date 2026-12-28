import { Buffer } from "node:buffer";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { firebaseAdmin } from "../server/firebase.js";
import { requireAdmin } from "../server/admin.js";
import { check, MediaError } from "../server/media-policy.js";

// Keep timestamp precision and reject unknown Firestore types instead of silently losing data.
function encode(value) {
  if (value instanceof Timestamp)
    return { $timestamp: [value.seconds, value.nanoseconds] };
  if (Array.isArray(value)) return value.map(encode);
  if (value !== null && typeof value === "object") {
    check(
      Object.getPrototypeOf(value) === Object.prototype &&
        !Object.hasOwn(value, "$timestamp"),
      "Unsupported record format.",
      422,
    );
    return Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, encode(v)]),
    );
  }
  check(
    typeof value !== "number" || Number.isFinite(value),
    "Unsupported number.",
    422,
  );
  return value;
}

async function exportData(db, includeMessages) {
  return db.runTransaction(
    async (tx) => {
      const records = [];
      let bytes = 0;
      function add(doc) {
        const row = { path: doc.ref.path, data: encode(doc.data()) };
        bytes += Buffer.byteLength(JSON.stringify(row)) + 1;
        check(
          bytes <= 4000000,
          "This backup is too large. Export from Firestore instead.",
          413,
        );
        records.push(row);
      }
      const website = await tx.get(db.doc("website/public"));
      if (website.exists) add(website);
      const collections = ["projects", "projectSlugs", "gallery"];
      if (includeMessages) collections.push("messages");
      for (const name of collections) {
        let cursor;
        const query = db.collection(name).limit(100);
        do {
          const page = await tx.get(cursor ? query.startAfter(cursor) : query);
          page.docs.forEach(add);
          cursor = page.size === 100 ? page.docs.at(-1) : null;
        } while (cursor);
      }
      return {
        format: "ikram-v1",
        createdAt: new Date().toISOString(),
        includeMessages,
        records,
      };
    },
    { readOnly: true },
  );
}

export function createBackupHandler(connect) {
  return async function backup(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      check(req.method === "POST", "POST required.", 405);
      const { deps } = await requireAdmin(req, connect);
      check(
        typeof req.body?.includeMessages === "boolean",
        "Choose a backup type.",
      );
      const data = await exportData(deps.db, req.body.includeMessages);
      res.setHeader(
        "Content-Disposition",
        "attachment; filename=ikram-backup.json",
      );
      return res.status(200).json(data);
    } catch (error) {
      if (error instanceof MediaError)
        return res.status(error.status).json({ error: error.message });
      return res
        .status(503)
        .json({ error: "Backup unavailable. Please try again." });
    }
  };
}
export default createBackupHandler(() => {
  const app = firebaseAdmin();
  return { db: getFirestore(app), auth: getAuth(app) };
});
