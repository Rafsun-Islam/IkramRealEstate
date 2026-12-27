import { timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { env } from "node:process";
import { cert, initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { v2 as cloudinary } from "cloudinary";
import { check, MediaError } from "../server/media-policy.js";
import { handleMedia, runCleanup } from "../server/media-service.js";

function services() {
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON || "null");
  const name = env.VITE_CLOUDINARY_CLOUD_NAME;
  check(
    account?.project_id &&
      account.project_id === env.VITE_FIREBASE_PROJECT_ID &&
      name &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET,
    "Media service is not configured.",
    503,
  );
  const app =
    getApps().find((item) => item.name === "media") ||
    initializeApp(
      { credential: cert(account), projectId: account.project_id },
      "media",
    );
  cloudinary.config({
    cloud_name: name,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
    signature_algorithm: "sha256",
  });
  return {
    name,
    db: getFirestore(app),
    auth: getAuth(app),
    uploader: cloudinary.uploader,
  };
}

export function createHandler(connect) {
  return async function media(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      // Vercel sends a scheduled GET. It can only process the existing queue.
      if (req.method === "GET") {
        const secret = env.CRON_SECRET;
        check(
          secret && secret.length >= 16,
          "Scheduled cleanup is not configured.",
          503,
        );
        const expected = Buffer.from("Bearer " + secret);
        const supplied = Buffer.from(req.headers.authorization || "");
        check(
          supplied.length === expected.length &&
            timingSafeEqual(supplied, expected),
          "Unauthorized.",
          401,
        );
        const result = await runCleanup(connect());
        return res.status(200).json(result);
      }
      check(req.method === "POST", "Use POST.", 405);
      const bearer = /^Bearer (\S+)$/.exec(req.headers.authorization || "");
      check(bearer, "Sign in to continue.", 401);
      check(
        req.headers["content-type"]?.split(";")[0] === "application/json",
        "Expected JSON.",
        415,
      );
      const deps = connect();
      const token = await deps.auth
        .verifyIdToken(bearer[1], true)
        .catch(() => null);
      check(token?.uid, "Your session expired. Sign in again.", 401);
      const role = await deps.db.collection("admins").doc(token.uid).get();
      check(
        role.get("enabled") === true,
        "Administrator access required.",
        403,
      );
      check(req.body && typeof req.body.action === "string");
      const result = await handleMedia(deps, token.uid, req.body);
      res.status(200).json(result);
    } catch (error) {
      if (error instanceof MediaError)
        return res.status(error.status).json({ error: error.message });
      console.error(
        "Media operation failed",
        error.code || error.http_code || "unknown",
      );
      res.status(500).json({
        error:
          "Media service unavailable. Check the dashboard before retrying.",
      });
    }
  };
}
export default createHandler(services);
