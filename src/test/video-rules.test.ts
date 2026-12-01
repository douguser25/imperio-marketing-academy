import { describe, expect, it } from "vitest";
import { mayPublishVideo, parseVideoUrl } from "@/lib/video-rules";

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
});