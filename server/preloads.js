const routes = {
  "/": ["Home", "twilight", 1800],
  "/projects": ["Projects", "twilight", 1800],
  "/about": ["About", "hero-2", 1600],
  "/gallery": ["Gallery", "hero-3", 1600],
  "/contact": ["Contact", "lounge", 1800],
  "/projects/:slug": ["ProjectDetails"],
};

// Resolve the final hashed assets. Give each page only its own entry and first image.
export function withPreloads(template, path, bundle) {
  const [page, hero, width] = routes[path];
  const files = Object.values(bundle);
  const tags = [];
  if (hero) {
    const asset = (name) =>
      files.find(
        (file) => file.type === "asset" && file.names?.includes(name + ".webp"),
      )?.fileName;
    const small = asset(hero + "-small"),
      large = asset(hero);
    if (small && large)
      tags.push(
        '<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesizes="100vw" imagesrcset="/' +
          small +
          " 1000w, /" +
          large +
          " " +
          width +
          'w">',
      );
  }
  const chunk = files.find(
    (file) =>
      file.type === "chunk" &&
      file.facadeModuleId?.endsWith("/pages/" + page + ".jsx"),
  );
  if (chunk) {
    tags.push('<link rel="modulepreload" href="/' + chunk.fileName + '">');
    for (const css of chunk.viteMetadata?.importedCss ?? [])
      tags.push('<link rel="preload" as="style" href="/' + css + '">');
  }
  return template.replace("</head>", () => tags.join("\n") + "\n</head>");
}
