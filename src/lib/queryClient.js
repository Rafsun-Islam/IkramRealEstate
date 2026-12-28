import { firebaseReady } from "./clientConfig";
import { QueryClient, onlineManager } from "@tanstack/react-query";

if (globalThis.navigator?.onLine === false) onlineManager.setOnline(false);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 min
      gcTime: 1000 * 60 * 5,
      retry: firebaseReady ? 2 : false,
      refetchOnWindowFocus: false,
    },
  },
});

export function invalidateProjects() {
  return queryClient.invalidateQueries({
    predicate: ({ queryKey }) =>
      [
        "project",
        "projects",
        "project-catalog",
        "featured-projects",
        "admin-projects",
        "admin-inventory",
      ].includes(queryKey[0]),
  });
}
