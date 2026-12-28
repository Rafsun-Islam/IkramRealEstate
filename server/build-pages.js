import { withPreloads } from "./preloads.js";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pages, siteOrigin } from "../src/utils/seoSchemas.js";
import { renderPage } from "./seo.js";

export function buildPages(siteUrl) {
  const origin = siteOrigin(siteUrl);
  return {
    name: "ikram-public-pages",
    apply: "build",
    async writeBundle({ dir }, bundle) {
      const template = await readFile(join(dir, "index.html"), "utf8");
      const output = (name, body) => writeFile(join(dir, name), body);
      await output(
        "project-shell.html",
        withPreloads(template, "/projects/:slug", bundle),
      );
      for (const path of Object.keys(pages)) {
        await output(
          (path.slice(1) || "index") + ".html",
          renderPage(withPreloads(template, path, bundle), origin, { path }),
        );
      }
      await output(
        "admin.html",
        renderPage(template, origin, {
          path: "/admin",
          title: "Admin",
          noindex: true,
        }),
      );
      await output(
        "404.html",
        renderPage(template, origin, {
          path: "/404",
          title: "Page not found",
          noindex: true,
        }),
      );
      await output(
        "robots.txt",
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: " +
          origin +
          "/sitemap.xml\n",
      );
    },
  };
}
