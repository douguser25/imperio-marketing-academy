import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseVideoUrl } from "@/lib/video-rules";
import { videoLessonQuery } from "@/lib/video-query";

export const Route = createFileRoute("/videoaulas/$aulaId")({
  loader: async ({ context, params }) => {
    const lesson = await context.queryClient.ensureQueryData(videoLessonQuery(params.aulaId));
    if (!lesson) throw notFound();
    return lesson;
  },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.title ?? "Videoaula indisponível"} — IMPÉRIO DIGITAL` },
    { name: "description", content: loaderData?.description.slice(0, 160) || "Aula em vídeo do IMPÉRIO DIGITAL." },
    { property: "og:title", content: `${loaderData?.title ?? "Videoaula indisponível"} — IMPÉRIO DIGITAL` },
    { property: "og:description", content: loaderData?.description.slice(0, 160) || "Aula em vídeo do IMPÉRIO DIGITAL." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ...(loaderData?.cover_url.startsWith("https://") ? [{ property: "og:image", content: loaderData.cover_url }, { name: "twitter:image", content: loaderData.cover_url }] : []),
    ...(!loaderData ? [{ name: "robots", content: "noindex" }] : []),
  ] }),
  notFoundComponent: () => <div className="mx-auto max-w-6xl px-5 py-20"><h1 className="text-3xl font-semibold">Videoaula indisponível</h1><p className="mt-3 text-muted-foreground">Esta aula não está publicada ou foi removida.</p><Button asChild variant="imperial" className="mt-6"><Link to="/videoaulas">Voltar à biblioteca</Link></Button></div>,
  component: VideoLesson,
});

function VideoLesson() {
  const { aulaId } = Route.useParams();
  const { data: lesson } = useSuspenseQuery(videoLessonQuery(aulaId));
  if (!lesson) return <div className="mx-auto max-w-6xl px-5 py-20"><h1 className="text-3xl">Videoaula indisponível</h1><Button asChild className="mt-6"><Link to="/videoaulas">Voltar à biblioteca</Link></Button></div>;
  const video = parseVideoUrl(lesson.video_url);
  return <article className="mx-auto max-w-6xl px-5 py-10">
    <Button asChild variant="ghost" className="mb-6"><Link to="/videoaulas"><ArrowLeft /> Todas as videoaulas</Link></Button>
    <h1 className="break-words text-3xl font-semibold md:text-5xl">{lesson.title}</h1>
    <div className="mt-8 aspect-video overflow-hidden rounded-lg border border-border bg-surface">
      {video ? <iframe className="h-full w-full" src={video.embed} title={lesson.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> : <p role="alert" className="p-6">O link desta videoaula está indisponível.</p>}
    </div>
    {video && <Button asChild variant="ghost" size="sm" className="mt-3"><a href={video.url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Abrir no {video.provider}</a></Button>}
    <p className="mt-6 max-w-3xl whitespace-pre-wrap break-words leading-relaxed text-muted-foreground">{lesson.description}</p>
  </article>;
}