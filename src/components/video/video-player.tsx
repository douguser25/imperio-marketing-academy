import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AlertCircle, LogIn } from "lucide-react";
import type Player from "@vimeo/player";
import { Button } from "@/components/ui/button";
import { useVideoProgress } from "@/hooks/use-video-progress";
import type { ParsedVideoUrl } from "@/lib/video-rules";

interface VideoPlayerProps {
  lessonId: string;
  title: string;
  video: ParsedVideoUrl | null;
  playbackUrl?: string;
  poster?: string;
}

interface PlayerProgress {
  initialPosition: number;
  saveProgress: (input: { positionSeconds: number; durationSeconds: number; completed?: boolean }) => void;
}

export function formatVideoTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const remainder = safe % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export function VideoPlayer({ lessonId, title, video, playbackUrl = "", poster = "" }: VideoPlayerProps) {
  const trackProgress = video?.provider !== "TikTok";
  const progress = useVideoProgress(lessonId, trackProgress);

  if (!video && !playbackUrl) {
    return <PlayerError message="O link ou arquivo desta videoaula está indisponível." />;
  }
  if (progress.isLoading) {
    return <div className="grid aspect-video w-full place-items-center rounded-lg border border-border bg-surface text-sm text-muted-foreground">Carregando seu progresso...</div>;
  }

  return <>
    <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface">
      {playbackUrl ? (
        <UploadedPlayer title={title} src={playbackUrl} poster={poster} progress={progress} />
      ) : video?.provider === "YouTube" ? (
        <YouTubePlayer title={title} video={video} progress={progress} />
      ) : video?.provider === "Vimeo" ? (
        <VimeoPlayer title={title} video={video} progress={progress} />
      ) : video?.provider === "TikTok" ? (
        <iframe
          className="h-full w-full"
          src={video.embed}
          title={title}
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : <PlayerError message="Este formato de vídeo não é compatível." />}
    </div>
    {trackProgress && progress.initialPosition > 0 && !progress.completed && (
      <p className="mt-3 text-sm text-primary">Continuando de {formatVideoTime(progress.initialPosition)}.</p>
    )}
    {trackProgress && !progress.user && (
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>Entre na sua conta para continuar de onde parou.</span>
        <Button asChild variant="ghost" size="sm"><Link to="/auth"><LogIn /> Entrar</Link></Button>
      </div>
    )}
    {progress.error && <p className="mt-3 text-sm text-destructive">Não foi possível carregar seu progresso salvo.</p>}
  </>;
}

function UploadedPlayer({ title, src, poster, progress }: { title: string; src: string; poster: string; progress: PlayerProgress }) {
  const ref = useRef<HTMLVideoElement>(null);
  const restored = useRef(false);
  const lastSaved = useRef(-1);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = ref.current;
    return () => {
      if (element && element.duration > 0 && element.currentTime > 0) {
        progress.saveProgress({ positionSeconds: element.currentTime, durationSeconds: element.duration });
      }
    };
  }, [progress.saveProgress]);

  if (error) return <PlayerError message="Não foi possível reproduzir este arquivo. Tente novamente ou envie o vídeo em MP4 ou WebM." />;

  return <video
    ref={ref}
    className="h-full w-full bg-background"
    src={src}
    poster={poster || undefined}
    title={title}
    controls
    playsInline
    preload="metadata"
    onError={() => setError(true)}
    onLoadedMetadata={(event) => {
      const element = event.currentTarget;
      if (!restored.current && progress.initialPosition > 0 && progress.initialPosition < element.duration - 2) {
        element.currentTime = progress.initialPosition;
      }
      restored.current = true;
    }}
    onTimeUpdate={(event) => {
      const element = event.currentTarget;
      const current = Math.floor(element.currentTime);
      if (current > 0 && Math.abs(current - lastSaved.current) >= 10) {
        lastSaved.current = current;
        progress.saveProgress({ positionSeconds: current, durationSeconds: element.duration });
      }
    }}
    onPause={(event) => {
      const element = event.currentTarget;
      if (element.currentTime > 0 && !element.ended) {
        progress.saveProgress({ positionSeconds: element.currentTime, durationSeconds: element.duration });
      }
    }}
    onEnded={(event) => {
      const element = event.currentTarget;
      progress.saveProgress({ positionSeconds: element.duration, durationSeconds: element.duration, completed: true });
    }}
  />;
}

interface YouTubePlayerInstance {
  destroy: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getIframe: () => HTMLIFrameElement;
}

interface YouTubeNamespace {
  Player: new (element: HTMLElement, options: {
    videoId: string;
    host: string;
    playerVars: { start: number; rel: number; playsinline: number };
    events: {
      onReady: (event: { target: YouTubePlayerInstance }) => void;
      onStateChange: (event: { data: number; target: YouTubePlayerInstance }) => void;
      onError: () => void;
    };
  }) => YouTubePlayerInstance;
}

type YouTubeWindow = Window & {
  YT?: YouTubeNamespace;
  onYouTubeIframeAPIReady?: () => void;
};

function loadYouTubeApi() {
  const youtubeWindow = window as YouTubeWindow;
  if (youtubeWindow.YT) return Promise.resolve(youtubeWindow.YT);
  return new Promise<YouTubeNamespace>((resolve, reject) => {
    const previous = youtubeWindow.onYouTubeIframeAPIReady;
    youtubeWindow.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (youtubeWindow.YT) resolve(youtubeWindow.YT);
      else reject(new Error("Player do YouTube indisponível"));
    };
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => reject(new Error("Não foi possível carregar o YouTube"));
      document.head.appendChild(script);
    }
    window.setTimeout(() => reject(new Error("Tempo esgotado ao carregar o YouTube")), 15000);
  });
}

function YouTubePlayer({ title, video, progress }: { title: string; video: ParsedVideoUrl; progress: PlayerProgress }) {
  const container = useRef<HTMLDivElement>(null);
  const initialPosition = useRef(progress.initialPosition).current;
  const [error, setError] = useState(false);

  useEffect(() => {
    let disposed = false;
    let player: YouTubePlayerInstance | null = null;
    let timer = 0;
    const save = () => {
      if (!player) return;
      const duration = player.getDuration();
      const position = player.getCurrentTime();
      if (duration > 0 && position > 0) progress.saveProgress({ positionSeconds: position, durationSeconds: duration });
    };
    void loadYouTubeApi().then((YT) => {
      if (disposed || !container.current) return;
      const videoId = video.embed.split("/").pop()!;
      player = new YT.Player(container.current, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: { start: Math.max(0, Math.floor(initialPosition)), rel: 0, playsinline: 1 },
        events: {
          onReady: (event) => { event.target.getIframe().title = title; },
          onStateChange: (event) => {
            if (event.data === 0) {
              const duration = event.target.getDuration();
              progress.saveProgress({ positionSeconds: duration, durationSeconds: duration, completed: true });
            } else if (event.data === 2) save();
          },
          onError: () => setError(true),
        },
      });
      timer = window.setInterval(save, 5000);
    }).catch(() => { if (!disposed) setError(true); });
    return () => {
      disposed = true;
      window.clearInterval(timer);
      save();
      player?.destroy();
    };
  }, [initialPosition, progress.saveProgress, title, video.embed]);

  if (error) return <PlayerError message="Não foi possível carregar o player do YouTube. Use o link abaixo para abrir o vídeo." />;
  return <div ref={container} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />;
}

function VimeoPlayer({ title, video, progress }: { title: string; video: ParsedVideoUrl; progress: PlayerProgress }) {
  const container = useRef<HTMLDivElement>(null);
  const initialPosition = useRef(progress.initialPosition).current;
  const [error, setError] = useState(false);

  useEffect(() => {
    let disposed = false;
    let player: Player | null = null;
    let lastSaved = -1;
    void import("@vimeo/player").then(async ({ default: VimeoPlayer }) => {
      if (disposed || !container.current) return;
      player = new VimeoPlayer(container.current, { url: video.url as `https://vimeo.com/${string}`, responsive: true, title: true });
      player.on("timeupdate", ({ seconds, duration }) => {
        const current = Math.floor(seconds);
        if (current > 0 && Math.abs(current - lastSaved) >= 5) {
          lastSaved = current;
          progress.saveProgress({ positionSeconds: seconds, durationSeconds: duration });
        }
      });
      player.on("ended", ({ duration }) => {
        progress.saveProgress({ positionSeconds: duration, durationSeconds: duration, completed: true });
      });
      player.on("error", () => setError(true));
      if (initialPosition > 0) await player.setCurrentTime(initialPosition);
      await player.ready();
      const iframe = container.current?.querySelector("iframe");
      if (iframe) iframe.title = title;
    }).catch(() => { if (!disposed) setError(true); });
    return () => {
      disposed = true;
      if (player) void player.destroy();
    };
  }, [initialPosition, progress.saveProgress, title, video.url]);

  if (error) return <PlayerError message="Não foi possível carregar o player do Vimeo. Use o link abaixo para abrir o vídeo." />;
  return <div ref={container} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />;
}

function PlayerError({ message }: { message: string }) {
  return <div role="alert" className="grid h-full place-items-center p-6 text-center text-muted-foreground">
    <div><AlertCircle class="mx-auto mb-3 h-8 w-8 text-primary" /><p>{message}</p></div>
  </div>;
}
