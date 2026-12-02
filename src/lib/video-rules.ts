export function parseVideoUrl(input: string): { url: string; embed: string; provider: string } | null {
  try {
    const u = new URL(input.trim());
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "youtu.be") {
      const id = host === "youtu.be" ? u.pathname.slice(1) : u.pathname === "/watch" ? u.searchParams.get("v") : u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})$/)?.[1];
      if (!id || !/^[\w-]{11}$/.test(id)) return null;
      return { url: `https://www.youtube.com/watch?v=${id}`, embed: `https://www.youtube-nocookie.com/embed/${id}`, provider: "YouTube" };
    }
    if (host === "vimeo.com" && /^\/\d+$/.test(u.pathname)) {
      const id = u.pathname.slice(1);
      return { url: `https://vimeo.com/${id}`, embed: `https://player.vimeo.com/video/${id}`, provider: "Vimeo" };
    }
    return null;
  } catch { return null; }
}

export function mayPublishVideo(authorized: boolean, videoUrl: string) {
  return authorized && parseVideoUrl(videoUrl) !== null;
}

export function validateVideoCover(file: { type: string; size: number }): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Escolha uma imagem JPG, PNG ou WebP.";
  if (file.size > 5 * 1024 * 1024) return "A imagem deve ter no máximo 5 MB.";
  return null;
}