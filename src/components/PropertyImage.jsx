import { useState } from "react";
import { buildCloudinaryUrl, isCloudinaryUrl } from "../utils/cloudinaryUrl";
import placeholder from "../assets/images/logo.png";

export default function PropertyImage({
  src,
  alt = "",
  sizes = "(max-width:620px) 88vw, (max-width:1020px) 43vw, (min-width:1550px) 440px, 29vw",
  hero = false,
  loading = hero ? "eager" : "lazy",
  ...props
}) {
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(null);
  const fallback = !src || failed === src;
  const widths = hero
    ? [640, 1000, 1280, 1600]
    : [320, 480, 640, 800, 1000, 1200];
  const cloud = !fallback && isCloudinaryUrl(src);
  const srcSet = cloud
    ? widths
        .map((width) => buildCloudinaryUrl(src, { width }) + " " + width + "w")
        .join(", ")
    : undefined;
  return (
    <img
      {...props}
      alt={alt}
      className={
        fallback ? "media-unavailable" : loaded === src ? "" : "media-loading"
      }
      decoding="async"
      loading={loading}
      fetchPriority={hero ? "high" : undefined}
      sizes={cloud ? sizes : undefined}
      srcSet={srcSet}
      src={
        fallback
          ? placeholder
          : buildCloudinaryUrl(src, { width: hero ? 1600 : 800 })
      }
      onLoad={() => setLoaded(src)}
      onError={() => setFailed(src)}
    />
  );
}
