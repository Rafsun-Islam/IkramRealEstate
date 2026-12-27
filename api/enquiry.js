import { Buffer } from "node:buffer";
import { env } from "node:process";
import { isIP } from "node:net";
import { getFirestore } from "firebase-admin/firestore";
import { firebaseAdmin } from "../server/firebase.js";
import { saveEnquiry } from "../server/enquiries.js";
import { limits, prepareEnquiry } from "../src/utils/enquiry.js";

const fields = Object.keys(limits);
const maxBytes = 24 * 1024;
export function createEnquiryHandler(connect) {
  return async function enquiry(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    const stop = (status) => res.status(status).json({ ok: false });
    const accepted = () => res.status(200).json({ ok: true });
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return stop(405);
    }
    if (
      req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !==
      "application/json"
    )
      return stop(415);
    if (req.headers["sec-fetch-site"] === "cross-site") return stop(403);
    if (Number(req.headers["content-length"]) > maxBytes) return stop(413);
    let body;
    try {
      body = req.body;
    } catch {
      return stop(400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body))
      return stop(400);
    if (Buffer.byteLength(JSON.stringify(body)) > maxBytes) return stop(413);
    if (typeof body.website === "string" && body.website.trim())
      return accepted();
    if (
      Object.keys(body).some(
        (key) => !fields.includes(key) && key !== "website",
      ) ||
      (body.website !== undefined && typeof body.website !== "string") ||
      fields.some(
        (key) =>
          typeof body[key] !== "string" ||
          body[key].length > limits[key] ||
          /\p{Cc}/u.test(
            key === "message" ? body[key].replace(/[\t\n\r]/g, "") : body[key],
          ),
      )
    )
      return stop(400);
    const { data } = prepareEnquiry(body);
    if (!data) return stop(400);
    try {
      const { db, secret, ip } = connect(req);
      if (!secret || secret.length < 16 || !isIP(ip)) return stop(503);
      const retry = await saveEnquiry({ db, secret }, ip, data);
      if (retry) {
        res.setHeader("Retry-After", String(retry));
        return stop(429);
      }
      return accepted();
    } catch {
      return stop(503);
    }
  };
}

export default createEnquiryHandler((req) => ({
  db: getFirestore(firebaseAdmin()),
  secret: env.CRON_SECRET,
  ip: req.headers["x-vercel-forwarded-for"],
}));
