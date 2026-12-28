import { useEffect, useRef, useState } from "react";

// Keep the intrinsic dimensions while reserving bandwidth for the first screen.
export default function DeferredImage({ src, srcSet, alt, ...props }) {
  const ref = useRef(null);
  const [near, setNear] = useState(() => !("IntersectionObserver" in window));
  useEffect(() => {
    if (near) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);
  return (
    <img
      ref={ref}
      {...props}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      alt={alt}
      srcSet={near ? srcSet : undefined}
      src={near ? src : undefined}
      style={near ? undefined : { opacity: 0 }}
    />
  );
}
