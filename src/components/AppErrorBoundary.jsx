import { useEffect, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";

export function ErrorFallback() {
  const [offline, setOffline] = useState(() => !navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    update();
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  // React.lazy caches failed imports. A fresh document also picks up a new deployment.
  return (
    <main className="error-boundary">
      <h1>This page couldn’t load</h1>
      <p role="status">
        {offline
          ? "You’re offline. Reconnect to reload this page."
          : "Reload this page to try again."}
      </p>
      <button
        type="button"
        disabled={offline}
        onClick={() => window.location.reload()}
      >
        Reload page
      </button>
      {window.location.pathname !== "/" && <a href="/">Back to home</a>}
    </main>
  );
}

export default function AppErrorBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>
  );
}
