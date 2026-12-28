import { metadata, pages, validSlug } from "../src/utils/seoSchemas.js";

function escape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
export function renderPage(template, origin, props) {
  const { pageTitle, meta, url, json } = metadata(origin, props);
  const tags = ["<title data-initial-seo>" + escape(pageTitle) + "</title>"];
  for (const { name, property, content } of meta) {
    tags.push(
      "<meta data-initial-seo " +
        (name ? 'name="' + name : 'property="' + property) +
        '" content="' +
        escape(content) +
        '">',
    );
  }
  if (url)
    tags.push(
      '<link data-initial-seo rel="canonical" href="' + escape(url) + '">',
    );
  if (json)
    tags.push(
      '<script data-initial-seo type="application/ld+json">' +
        json +
        "</script>",
    );
  return template.replace("</head>", () => tags.join("\n") + "\n</head>");
}

export function sitemap(origin, docs) {
  const projects = new Map();
  for (const doc of docs) {
    const slug = doc.get("slug");
    if (!validSlug(slug)) continue;
    projects.set(slug, projects.has(slug) ? null : doc);
  }
  const entries = Object.keys(pages).map(
    (path) => "<url><loc>" + escape(origin + path) + "</loc></url>",
  );
  for (const [slug, doc] of projects) {
    if (!doc) continue;
    const date = doc.get("updatedAt")?.toDate?.();
    const lastmod = date ? "<lastmod>" + date.toISOString() + "</lastmod>" : "";
    entries.push(
      "<url><loc>" +
        escape(origin + "/projects/" + slug) +
        "</loc>" +
        lastmod +
        "</url>",
    );
  }
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join("\n") +
    "\n</urlset>"
  );
}
