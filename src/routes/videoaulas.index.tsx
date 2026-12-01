import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Film, Play, Search } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { videoLibraryQuery } from "@/lib/video-query";

export const Route = createFileRoute("/videoaulas/")({
  validateSearch: (input: Record<string, unknown>): { pagina?: number; categoria?: string; busca?: string } => ({
    ...(Number(input["pagina"]) > 0 ? { pagina: Math.floor(Number(input["pagina"])) } : {}),
    ...(typeof input["categoria"] === "string" ? { categoria: input["categoria"] } : {}),
    ...(typeof input["busca"] === "string" ? { busca: input["busca"].slice(0, 180) } : {}),
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(videoLibraryQuery(deps.pagina ?? 0, deps.categoria ?? "", deps.busca ?? "")),
  head: () => ({ meta: [
    { title: "Aulas em Vídeo — IMPÉRIO DIGITAL" },
    { name: "description", content: "Biblioteca de videoaulas de marketing digital, organizada por categorias no IMPÉRIO DIGITAL." },
    { property: "og:title", content: "Aulas em Vídeo — IMPÉRIO DIGITAL" },
    { property: "og:description", content: "Explore as videoaulas publicadas pelo proprietário do IMPÉRIO DIGITAL." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: VideoLibrary,
});

function VideoLibrary() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [term, setTerm] = useState(search.busca ?? "");
  const page = search.pagina ?? 0;
  const { data } = useSuspenseQuery(videoLibraryQuery(page, search.categoria ?? "", search.busca ?? ""));
  return <>
    <PageHero eyebrow="Biblioteca" title={<>Aulas em <span className="text-gold">Vídeo</span></>} />
    <section className="mx-auto max-w-6xl px-5 py-10">
      <form className="flex flex-col gap-3 md:flex-row" onSubmit={(e) => { e.preventDefault(); navigate({ search: { ...search, busca: term, pagina: 0 } }); }}>
        <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Buscar videoaulas" placeholder="Buscar videoaulas" value={term} onChange={(e) => setTerm(e.target.value)} className="pl-10" /></label>
        <select aria-label="Filtrar categoria" value={search.categoria ?? ""} className="h-10 rounded-md border border-input bg-surface px-3 text-foreground md:max-w-xs" onChange={(e) => navigate({ search: { ...search, categoria: e.target.value, pagina: 0 } })}>
          <option value="">Todas as categorias</option>{data.categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <Button variant="imperial" type="submit"><Search /> Buscar</Button>
      </form>
      <p className="mt-5 text-sm text-muted-foreground">{data.count} {data.count === 1 ? "videoaula" : "videoaulas"}</p>
      {data.lessons.length ? <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.lessons.map((l) => <Link key={l.id} to="/videoaulas/$aulaId" params={{ aulaId: l.id }} className="group overflow-hidden rounded-lg border border-border bg-card-imperial shadow-card transition-transform hover:-translate-y-1 hover:border-primary/60 motion-reduce:transform-none">
        <div className="relative aspect-video overflow-hidden bg-surface">
          {l.cover_url ? <img src={l.cover_url} alt={l.title} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.hidden = true; }} /> : <Film className="absolute inset-0 m-auto h-14 w-14 text-primary/40" />}
          <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-primary/50 bg-background/90 text-primary"><Play className="h-5 w-5" /></span>
        </div>
        <div className="p-5"><p className="text-xs text-primary">{data.categories.find((c) => c.id === l.category_id)?.title}</p><h2 className="mt-2 break-words text-xl font-semibold">{l.title}</h2><p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{l.description}</p></div>
      </Link>)}</div> : <div className="py-20 text-center"><Film className="mx-auto h-12 w-12 text-primary" /><h2 className="mt-5 text-2xl font-semibold">{search.busca || search.categoria ? "Nenhuma videoaula encontrada" : "Novas videoaulas em breve"}</h2><p className="mt-3 text-muted-foreground">{search.busca || search.categoria ? "Tente outra busca ou categoria." : "As aulas aparecerão aqui quando forem publicadas."}</p></div>}
      {data.count > 12 && <div className="mt-8 flex items-center justify-between gap-4"><Button variant="imperial" disabled={page === 0} onClick={() => navigate({ search: { ...search, pagina: page - 1 } })}>Anterior</Button><span className="text-sm">Página {page + 1}</span><Button variant="imperial" disabled={(page + 1) * 12 >= data.count} onClick={() => navigate({ search: { ...search, pagina: page + 1 } })}>Próxima</Button></div>}
    </section>
  </>;
}