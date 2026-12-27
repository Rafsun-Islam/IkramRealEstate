import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getGalleryImages,
  getGalleryCategories,
} from "../services/galleryService";

export function useGallery(category, pageSize) {
  const list = useInfiniteQuery({
    queryKey: ["gallery", "photos", pageSize, category],
    initialPageParam: null,
    queryFn: ({ pageParam }) =>
      getGalleryImages({ category, pageSize, lastDoc: pageParam }),
    getNextPageParam: (page) => page.lastDoc ?? undefined,
  });
  const items = list.data?.pages.flatMap((page) => page.items) ?? [];
  const needsCategories =
    category !== "All" || Boolean(list.data?.pages[0]?.lastDoc);
  const groups = useQuery({
    queryKey: ["gallery", "categories"],
    queryFn: getGalleryCategories,
    enabled: needsCategories,
  });
  const names =
    needsCategories && groups.data
      ? groups.data
      : items.map((item) => item.category);
  const filters = [...new Set(["All", ...names.filter(Boolean), category])];
  return { ...list, items, filters };
}
