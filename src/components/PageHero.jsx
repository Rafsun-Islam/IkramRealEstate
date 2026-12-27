export default function PageHero({ image, label, title, accent, children }) {
  return (
    <section className="page-hero">
      <img {...image} decoding="async" alt="" fetchPriority="high" />
      <div className="container">
        <span className="eyebrow">{label}</span>
        <h1>
          {title} <em>{accent}</em>
        </h1>
        <p>{children}</p>
      </div>
    </section>
  );
}
