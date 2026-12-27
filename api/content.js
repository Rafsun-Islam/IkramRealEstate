import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { firebaseAdmin } from "../server/firebase.js";
import { requireAdmin } from "../server/admin.js";
import { check, MediaError } from "../server/media-policy.js";
import { validateContent, defaults } from "../src/data/content.js";

export function createContentHandler(connect) {
  return async function content(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      if (req.method === "GET") {
        const snap = await connect().db.doc("website/public").get();
        if (!snap.exists)
          return res.status(200).json({ content: defaults, version: 0 });
        const { content } = validateContent(snap.get("content"));
        check(
          content && Number.isSafeInteger(snap.get("version")),
          "Unable to read website content.",
          503,
        );
        return res.status(200).json({ content, version: snap.get("version") });
      }
      check(req.method === "POST", "Unsupported request.", 405);
      const {
        deps: { db },
        token,
      } = await requireAdmin(req, connect);
      const { content, error } = validateContent(req.body?.content);
      check(content, error);
      const version = req.body.version;
      const ref = db.doc("website/public");
      await db.runTransaction(async (tx) => {
        const current = await tx.get(ref);
        check(
          version === (current.exists ? current.get("version") : 0),
          "Another administrator updated the website. Reload before editing.",
          409,
        );
        for (const id of content.featured.filter(Boolean)) {
          check(
            (await tx.get(db.collection("projects").doc(id))).exists,
            "A selected project no longer exists. Update your selections.",
            409,
          );
        }
        tx.set(ref, {
          content,
          version: version + 1,
          updatedAt: FieldValue.serverTimestamp(),
          updatedBy: token.uid,
        });
      });
      return res.status(200).json({ content, version: version + 1 });
    } catch (e) {
      if (e instanceof MediaError)
        return res.status(e.status).json({ error: e.message });
      return res
        .status(503)
        .json({ error: "Website content is unavailable. Please try again." });
    }
  };
}
export default createContentHandler(() => {
  const app = firebaseAdmin();
  return { db: getFirestore(app), auth: getAuth(app) };
});
