import { describe, expect, it } from "vitest";
import { mayPublishVideo, normalizeVideoProgress, parseVideoUrl, validateVideoCover, validateVideoFile } from "@/lib/video-rules";

describe("video lesson rules", () => {
  it("embeds authorized YouTube URLs on the privacy-enhanced host", () => {
    expect(parseVideoUrl("https://youtu.be/abcdefghijk?t=10")?.embed).toBe("https://www.youtube-nocookie.com/embed/abcdefghijk");
  });
  it("supports Vimeo embeds", () => {
    expect(parseVideoUrl("https://vimeo.com/123456789")?.embed).toBe("https://player.vimeo.com/video/123456789");
  });
  it("rejects arbitrary platforms and deceptive hosts", () => {
    expect(parseVideoUrl("https://youtube.com.evil.example/watch?v=abcdefghijk")).toBeNull();
    expect(parseVideoUrl("javascript:alert(1)")).toBeNull();
  });
  it("does not publish without authorization", () => {
    expect(mayPublishVideo(false, "https://youtu.be/abcdefghijk")).toBe(false);
    expect(mayPublishVideo(true, "https://youtu.be/abcdefghijk")).toBe(true);
  });
  it("accepts image covers up to 5 MB", () => {
    expect(validateVideoCover({ type: "image/png", size: 5 * 1024 * 1024 })).toBeNull();
    expect(validateVideoCover({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).not.toBeNull();
  });
  it("rejects executable and SVG cover uploads", () => {
    expect(validateVideoCover({ type: "image/svg+xml", size: 100 })).not.toBeNull();
    expect(validateVideoCover({ type: "text/html", size: 100 })).not.toBeNull();
  });
  it("embeds a complete TikTok video URL on the official player", () => {
    expect(parseVideoUrl("https://www.tiktok.com/@imperio.digital/video/7345678901234567890")).toEqual({
      url: "https://www.tiktok.com/@imperio.digital/video/7345678901234567890",
      embed: "https://www.tiktok.com/embed/v2/7345678901234567890",
      provider: "TikTok",
    });
  });
  it("rejects TikTok short links and lookalike hosts", () => {
    expect(parseVideoUrl("https://vt.tiktok.com/ZSabcdefg/")).toBeNull();
    expect(parseVideoUrl("https://tiktok.com.evil.example/@imperio/video/7345678901234567890")).toBeNull();
  });
  it("accepts MP4 and WebM uploads up to 500 MB", () => {
    expect(validateVideoFile({ type: "video/mp4", size: 500 * 1024 * 1024, name: "aula.mp4" })).toBeNull();
    expect(validateVideoFile({ type: "video/webm", size: 1024, name: "aula.webm" })).toBeNull();
    expect(validateVideoFile({ type: "video/mp4", size: 500 * 1024 * 1024 + 1, name: "aula.mp4" })).not.toBeNull();
  });
  it("rejects MOV and empty video uploads", () => {
    expect(validateVideoFile({ type: "video/quicktime", size: 1024, name: "aula.mov" })).not.toBeNull();
    expect(validateVideoFile({ type: "video/mp4", size: 0, name: "aula.mp4" })).not.toBeNull();
  });
  it("allows an authorized uploaded video to be published", () => {
    expect(mayPublishVideo(true, "", "123e4567-e89b-42d3-a456-426614174000.mp4")).toBe(true);
    expect(mayPublishVideo(false, "", "123e4567-e89b-42d3-a456-426614174000.mp4")).toBe(false);
  });
  it("resumes at the saved second without exceeding the duration", () => {
    expect(normalizeVideoProgress(12.8, 60)).toEqual({ positionSeconds: 12, durationSeconds: 60, completed: false });
    expect(normalizeVideoProgress(80, 60)).toEqual({ positionSeconds: 60, durationSeconds: 60, completed: true });
  });
  it("marks a video complete within the final five seconds", () => {
    expect(normalizeVideoProgress(55, 60).completed).toBe(true);
    expect(normalizeVideoProgress(54, 60).completed).toBe(false);
  });
});