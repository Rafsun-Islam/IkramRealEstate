import { Helmet } from "react-helmet-async";
import { metadata, siteOrigin } from "../utils/seoSchemas";

const origin = siteOrigin(import.meta.env.VITE_SITE_URL);
export default function SEO(props) {
  const { pageTitle, meta, url, json } = metadata(origin, props);
  return (
    <Helmet>
      <title>{pageTitle}</title>
      {meta.map((tag) => (
        <meta key={tag.name || tag.property} {...tag} />
      ))}
      {url && <link rel="canonical" href={url} />}
      {json && <script type="application/ld+json">{json}</script>}
    </Helmet>
  );
}
