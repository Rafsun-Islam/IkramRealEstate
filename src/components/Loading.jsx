import "./Loading.css";

export function RouteSkeleton({ detail = false }) {
  return (
    <div role="status" className="route-skeleton">
      <span className="sr-only">Loading page…</span>
      <div className="skeleton-cover">
        <div>
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="skeleton-content">
        <i />
        <i />
        {detail && <i />}
      </div>
    </div>
  );
}

export function CardSkeletons({ gallery = false, home = false }) {
  return (
    <div
      role="status"
      aria-label={gallery ? "Loading photos" : "Loading projects"}
      className={
        gallery ? "gallery-grid" : home ? "estate-grid" : "projects-grid"
      }
    >
      {Array.from({ length: gallery ? 5 : 3 }, (_, i) => (
        <div
          aria-hidden="true"
          className={
            gallery ? "gallery-card skeleton-photo" : "skeleton-listing"
          }
          key={i}
        >
          {gallery ? (
            <div />
          ) : (
            <>
              <div />
              <section>
                <i />
                <i />
                <i />
                <i />
              </section>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function AdminSkeleton({ label }) {
  return (
    <div role="status" className="admin-skeleton">
      <span className="sr-only">{label}</span>
      {[1, 2, 3].map((n) => (
        <div key={n}>
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
