import { siteData } from "../data/siteData.js";

export function siteOrigin(input) {
  const url = new URL(input?.trim() || "https://ikramrealestate.vercel.app");
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("VITE_SITE_URL must be an HTTPS origin.");
  return url.origin;
}

export const pages = {
  "/": [
    "Apartments & Commercial Property in Barisal",
    "Explore apartments and commercial spaces in Barisal with Ikram Real Estate. Compare locations, floor areas and prices, or arrange a site visit.",
  ],
  "/about": [
    "About our Barisal team",
    "Meet Ikram Real Estate in Barisal and learn how our team helps families and businesses choose property and plan site visits.",
  ],
  "/projects": [
    "Property projects in Barisal",
    "Browse residential and commercial projects in Barisal. Check locations, prices, floor areas, project status and available amenities.",
  ],
  "/gallery": [
    "Property gallery",
    "View photos of apartments, interiors, building exteriors and construction progress from Ikram Real Estate in Barisal.",
  ],
  "/contact": [
    "Contact our Barisal office",
    "Find our office in Barisal, check opening hours or contact Ikram Real Estate by phone, WhatsApp or email to arrange a property visit.",
  ],
};
export const validSlug = (slug) =>
  typeof slug === "string" &&
  slug.length <= 200 &&
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
function previewImage(project, origin) {
  const image =
    project?.coverImage || project?.image || project?.images?.[0]?.url;
  if (typeof image === "string" && image) {
    try {
      const url = new URL(image, origin);
      if (url.protocol === "https:" && !url.username && !url.password) {
        if (url.hostname === "res.cloudinary.com")
          url.pathname = url.pathname.replace(
            "/image/upload/",
            "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/",
          );
        return url.href;
      }
    } catch {
      /* A legacy image may be malformed. */
    }
  }
  return origin + "/og-image.jpg";
}
function business(origin, website) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": origin + "/#agency",
    name: siteData.name,
    alternateName: "ইকরাম রিয়েল এস্টেট",
    url: origin + "/",
    image: origin + "/og-image.jpg",
    areaServed: {
      "@type": "City",
      name: "Barisal",
      alternateName: ["Barishal", "বরিশাল"],
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "BD",
      addressLocality: "Barisal",
    },
    ...(website
      ? {
          telephone: website.contact.phoneHref.slice(4),
          email: website.contact.email,
          sameAs: [website.social.facebook],
        }
      : {}),
  };
}
function projectSchema(project, url, image, description) {
  const commercial = /commercial|office|shop|retail|showroom/i.test(
    project.type,
  );
  const residential = /residential|apartment|flat|condo/i.test(project.type);
  return {
    "@context": "https://schema.org",
    "@type": !commercial && residential ? "Residence" : "Place",
    name: project.title,
    url,
    description,
    image,
    address: {
      "@type": "PostalAddress",
      addressLocality: project.location,
      addressCountry: "BD",
    },
  };
}

export function metadata(
  origin,
  { path = "/", title, description, noindex = false, project, website },
) {
  const page = Object.hasOwn(pages, path) ? pages[path] : null;
  if (project) {
    path = "/projects/" + project.slug;
    title = [project.title, project.location].filter(Boolean).join(" – ");
    const text = String(project.description || project.overview || "")
      .replace(/\s+/g, " ")
      .trim();
    description =
      Array.from(text).length > 180
        ? Array.from(text).slice(0, 177).join("") + "…"
        : text ||
          "Explore " +
            title +
            " and contact our Barisal team to arrange a visit.";
  }
  const name = siteData.name;
  const pageTitle =
    path === "/"
      ? name + " | " + page[0]
      : (title || page?.[0] || "Website") + " | " + name;
  const summary = description || page?.[1] || siteData.description;
  const url = origin + path;
  const image = previewImage(project, origin);
  const meta = [
    {
      name: "robots",
      content: noindex ? "noindex, nofollow" : "index, follow",
    },
  ];
  if (noindex) return { pageTitle, meta };
  meta.push({ name: "description", content: summary });
  for (const [key, content] of Object.entries({
    site_name: name,
    type: "website",
    title: pageTitle,
    description: summary,
    url,
    image,
    "image:alt": project?.title || name,
  })) {
    meta.push({ property: "og:" + key, content });
  }
  for (const [key, content] of Object.entries({
    card: "summary_large_image",
    title: pageTitle,
    description: summary,
    image,
  }))
    meta.push({ name: "twitter:" + key, content });
  const schema = project
    ? projectSchema(project, url, image, summary)
    : path === "/" || path === "/contact"
      ? business(origin, website)
      : null;
  return {
    pageTitle,
    meta,
    url,
    json: schema ? JSON.stringify(schema).replaceAll("<", "\\u003c") : null,
  };
}
