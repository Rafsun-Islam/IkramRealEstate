import { readFile } from "node:fs/promises";
import { env } from "node:process";
import { getFirestore } from "firebase-admin/firestore";
import { firebaseAdmin } from "../server/firebase.js";
import { renderPage } from "../server/seo.js";
import { siteOrigin, validSlug } from "../src/utils/seoSchemas.js";

export function projectHandler(connect) {
  return async function projectPage(req, res) {
    res.setHeader("Cache-Control", "private, no-store");
    if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();
    const origin = siteOrigin(env.VITE_SITE_URL);
    const template = await readFile("dist/project-shell.html", "utf8");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    function send(code, props) {
      if (code !== 200) res.setHeader("X-Robots-Tag", "noindex");
      return res
        .status(code)
        .end(
          req.method === "HEAD"
            ? undefined
            : renderPage(template, origin, props),
        );
    }
    const missing = () =>
      send(404, { path: "/404", title: "Project not found", noindex: true });
    const slug = req.query.slug;
    if (!validSlug(slug)) return missing();
    try {
      const matches = await connect()
        .collection("projects")
        .where("slug", "==", slug)
        .limit(2)
        .select(
          "title",
          "slug",
          "description",
          "overview",
          "type",
          "location",
          "coverImage",
          "image",
          "images",
        )
        .get();
      if (matches.empty) return missing();
      if (matches.size !== 1)
        return send(409, {
          path: "/projects",
          title: "Project unavailable",
          noindex: true,
        });
      res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=120");
      return send(200, { project: matches.docs[0].data() });
    } catch {
      res.setHeader("Retry-After", "60");
      return send(503, {
        path: "/projects",
        title: "Project temporarily unavailable",
        noindex: true,
      });
    }
  };
}
export default projectHandler(() => getFirestore(firebaseAdmin()));
