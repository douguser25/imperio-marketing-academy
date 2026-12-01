import { queryOptions } from "@tanstack/react-query";
import { listVideoLibrary, getVideoLesson } from "./video.functions";

export const videoLibraryQuery = (page = 0, category = "", search = "") => queryOptions({
  queryKey: ["videos", "library", page, category, search],
  queryFn: () => listVideoLibrary({ data: { page, category, search } }),
  staleTime: 30_000,
  refetchOnWindowFocus: false,
});
export const videoLessonQuery = (id: string) => queryOptions({
  queryKey: ["videos", "lesson", id],
  queryFn: () => getVideoLesson({ data: { id } }),
  staleTime: 30_000,
});
