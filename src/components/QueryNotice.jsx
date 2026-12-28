export default function QueryNotice({ query, label }) {
  const { isPaused, isError, isFetching, refetch } = query;
  if (!isPaused && !isError) return null;

  return (
    <div className="query-notice" role="status">
      <p>
        {isPaused
          ? "You’re offline. We’ll update " + label + " when you reconnect."
          : "We couldn’t load " +
            label +
            ". Check your connection and try again."}
      </p>
      {!isPaused && (
        <button
          type="button"
          className="btn btn-secondary"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          {isFetching ? "Retrying…" : "Try again"}
        </button>
      )}
    </div>
  );
}
