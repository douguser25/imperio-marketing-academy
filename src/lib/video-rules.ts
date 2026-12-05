export type VideoProvider = "YouTube" | "Vimeo" | "TikTok";

export interface ParsedVideoUrl {
  url: string;
  embed: string;
  provider: VideoProvider;
}

export function parseVideoUrl(input: string): ParsedVideoUrl | null {
  try {
    const u = new URL(input.trim());
    if (u.protocol !== "https:") return null;
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "youtu.be") {
      const id = host === "youtu.be"
        ? u.pathname.slice(1)
        : u.pathname === "/watch"
          ? u.searchParams.get("v")
          : u.pathname.match(/^\/(?:shorts|embed)\/([\w-]{11})$/)?.[1];
      if (!id || !/^[\w-]{11}$/.test(id)) return null;
      return {
        url: `https://www.youtube.com/watch?v=${id}`,
        embed: `https://www.youtube-nocookie.com/embed/${id}`,
        provider: "YouTube",
      };
    }
    if (host === "vimeo.com" && /^\/\d+$/.test(u.pathname)) {
      const id = u.pathname.slice(1);
      return {
        url: `https://vimeo.com/${id}`,
        embed: `https://player.vimeo.com/video/${id}`,
        provider: "Vimeo",
      };
    }
    if (host === "tiktok.com") {
      const match = u.pathname.match(/^\/@([\w.-]+)\/video\/(\d+)$/);
      if (!match) return null;
      const username = match[1]!;
      const id = match[2]!;
      return {
        url: `https://www.tiktok.com/@${username}/video/${id}`,
        embed: `https://www.tiktok.com/embed/v2/${id}`,
        provider: "TikTok",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isUploadedVideoPath(path: string) {
  return /^[0-9a-f-]{36}\.(?:mp4|webm)$/.test(path);
}

export function mayPublishVideo(authorized: boolean, videoUrl: string, videoPath = "") {
  return authorized && (videoPath ? isUploadedVideoPath(videoPath) : parseVideoUrl(videoUrl) !== null);
}

export function validateVideoCover(file: { type: string; size: number }): string | null {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Escolha uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > 5 * 1024 * 1024) return "A imagem deve ter no máximo 5 MB.";
  return null;
}

export function validateVideoFile(file: { type: string; size: number; name: string }): string | null {
  const extension = file.name.toLowerCase().split(".").pop();
  const validType = ["video/mp4", "video/webm"].includes(file.type)
    || (file.type === "" && ["mp4", "webm"].includes(extension ?? ""));
  if (!validType) return "Escolha um vídeo MP4 ou WebM.";
  if (file.size > 500 * 1024 * 1024) return "O vídeo deve ter no máximo 500 MB.";
  if (file.size === 0) return "O arquivo de vídeo está vazio.";
  return null;
}

export function normalizeVideoProgress(positionSeconds: number, durationSeconds: number) {
  const duration = Math.max(0, Math.floor(Number.isFinite(durationSeconds) ? durationSeconds : 0));
  const position = Math.max(0, Math.floor(Number.isFinite(positionSeconds) ? positionSeconds : 0));
  return {
    positionSeconds: duration > 0 ? Math.min(position, duration) : position,
    durationSeconds: duration,
    completed: duration > 0 && position >= Math.max(0, duration - 5),
  };
}
