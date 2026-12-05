import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Não foi possível carregar as videoaulas.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export const listVideoLibrary = createServerFn({ method: "GET" })
  .inputValidator((input: { page: number; category: string; search: string }) => ({
    page: Math.max(0, Math.floor(input.page) || 0),
    category: /^[\da-f-]{36}$/i.test(input.category) ? input.category : "",
    search: input.search.replace(/[%_,()]/g, "").slice(0, 180),
  }))
  .handler(async ({ data }) => {
    const client = publicClient();
    let query = client.from("video_lessons").select("*", { count: "exact" }).eq("published", true).eq("authorized", true)
      .order("position").order("created_at", { ascending: false }).range(data.page * 12, data.page * 12 + 11);
    if (data.category) query = query.eq("category_id", data.category);
    if (data.search) query = query.or(`title.ilike.%${data.search}%,description.ilike.%${data.search}%`);
    const [lessons, categories] = await Promise.all([query, client.from("video_categories").select("*").order("position").order("title").limit(500)]);
    if (lessons.error || categories.error) throw new Error("Não foi possível carregar as videoaulas.");
    const paths = lessons.data.map((lesson) => lesson.cover_path).filter(Boolean);
    const covers = paths.length ? await client.storage.from("video-covers").createSignedUrls(paths, 3600) : null;
    const signed = new Map(covers?.data?.map((cover) => [cover.path, cover.signedUrl]));
    return { lessons: lessons.data.map((lesson) => ({ ...lesson, cover_url: signed.get(lesson.cover_path) || lesson.cover_url })), categories: categories.data, count: lessons.count ?? 0 };
  });

export const getVideoLesson = createServerFn({ method: "GET" })
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    if (!/^[\da-f-]{36}$/i.test(data.id)) return null;
    const client = publicClient();
    const { data: lesson, error } = await client.from("video_lessons").select("*").eq("id", data.id).eq("published", true).eq("authorized", true).maybeSingle();
    if (error) throw new Error("Não foi possível abrir a videoaula.");
    if (!lesson) return null;
    const [cover, playback] = await Promise.all([
      lesson.cover_path
        ? client.storage.from("video-covers").createSignedUrl(lesson.cover_path, 3600)
        : Promise.resolve(null),
      lesson.video_path
        ? client.storage.from("video-lessons").createSignedUrl(lesson.video_path, 3600)
        : Promise.resolve(null),
    ]);
    return {
      ...lesson,
      cover_url: cover?.data?.signedUrl || lesson.cover_url,
      playback_url: playback?.data?.signedUrl || "",
    };
  });
