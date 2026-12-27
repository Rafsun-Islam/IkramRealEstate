import { ErrorBoundary } from "react-error-boundary";

const ErrorFallback = ({ resetErrorBoundary }) => (
  <div className="error-boundary">
    <h2>Something went wrong.</h2>
    <p>Please reload the page or try again later.</p>
    <button onClick={resetErrorBoundary}>Try again</button>
  </div>
);

export default function AppErrorBoundary({ children }) {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>{children}</ErrorBoundary>
  );
}
