import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { firebaseReady } from "./clientConfig";
import { defaults, displayContent, validateContent } from "../data/content";
export const contentKey = ["website-content"];
async function request(options) {
  const response = await fetch("/api/content", {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data?.error || "Unable to load website content.");
  const { content } = validateContent(data?.content);
  if (!content || !Number.isSafeInteger(data.version))
    throw new Error("Incomplete website content. Please try again.");
  return { content, version: data.version };
}
export async function publishContent(content, version) {
  const { auth } = await import("./adminAuth");
  return auth.currentUser.getIdToken().then((token) =>
    request({
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ content, version }),
    }),
  );
}
export function useContent() {
  return useQuery({
    queryKey: contentKey,
    queryFn: () => request(),
    enabled: firebaseReady,
    retry: 1,
    refetchOnWindowFocus: true,
  });
}
export function useWebsite() {
  const { data } = useContent();
  return useMemo(() => displayContent(data?.content ?? defaults), [data]);
}
