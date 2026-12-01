import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { VideoManager } from "@/components/admin/video-manager";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin_/videoaulas")({
  head: () => ({ meta: [
    { title: "Gerenciar Videoaulas — IMPÉRIO DIGITAL" },
    { name: "description", content: "Gerenciamento exclusivo do proprietário das videoaulas do IMPÉRIO DIGITAL." },
    { property: "og:title", content: "Gerenciar Videoaulas — IMPÉRIO DIGITAL" },
    { property: "og:description", content: "Área restrita para organizar e publicar videoaulas." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: VideoAdmin,
});

function VideoAdmin() {
  return <div className="mx-auto max-w-6xl px-5 py-10"><Button asChild variant="ghost"><Link to="/admin"><ArrowLeft /> Painel administrativo</Link></Button><p className="eyebrow mt-6">Área do proprietário</p><h1 className="mt-2 text-3xl font-semibold md:text-5xl">Gerenciar Videoaulas</h1><VideoManager /></div>;
}