import { env } from "node:process";
import { getFirestore } from "firebase-admin/firestore";
import { firebaseAdmin } from "../server/firebase.js";
import { sitemap } from "../server/seo.js";
import { siteOrigin } from "../src/utils/seoSchemas.js";

export function sitemapHandler(connect) {
  return async function sitemapPage(req, res) {
    if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();
    try {
      const snapshot = await connect()
        .collection("projects")
        .select("slug", "updatedAt")
        .get();
      const xml = sitemap(siteOrigin(env.VITE_SITE_URL), snapshot.docs);
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300");
      return res.status(200).end(req.method === "HEAD" ? undefined : xml);
    } catch {
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Retry-After", "60");
      return res.status(503).end();
    }
  };
}
export default sitemapHandler(() => getFirestore(firebaseAdmin()));
