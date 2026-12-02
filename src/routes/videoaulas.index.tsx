import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Film, Play, Plus, Search } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/site/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useIsOwner } from "@/hooks/use-admin";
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
    { title: "Vídeo Aula — IMPÉRIO DIGITAL" },
    { name: "description", content: "Biblioteca de videoaulas de marketing digital, organizada por categorias no IMPÉRIO DIGITAL." },
    { property: "og:title", content: "Vídeo Aula — IMPÉRIO DIGITAL" },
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
  const owner = useIsOwner();
  const grouped = data.categories
    .map((category) => ({ category, lessons: data.lessons.filter((lesson) => lesson.category_id === category.id) }))
    .filter((group) => group.lessons.length > 0);

  return <>
    <PageHero eyebrow="Biblioteca" title={<span className="text-gold">Vídeo Aula</span>} />
    <section className="mx-auto max-w-6xl px-5 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Explore as aulas por categoria.</p>
        {owner.data === true && <Button asChild variant="imperial" size="icon" aria-label="Adicionar videoaula" title="Adicionar videoaula"><Link to="/admin/videoaulas" search={{ novo: true }}><Plus /></Link></Button>}
      </div>
      <form className="flex flex-col gap-3 md:flex-row" onSubmit={(event) => { event.preventDefault(); navigate({ search: { ...search, busca: term, pagina: 0 } }); }}>
        <label className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input aria-label="Buscar videoaulas" placeholder="Buscar videoaulas" value={term} onChange={(event) => setTerm(event.target.value)} className="pl-9" />
        </label>
        <select aria-label="Filtrar categoria" value={search.categoria ?? ""} className="h-10 rounded-md border border-input bg-surface px-3 text-foreground md:max-w-xs" onChange={(event) => navigate({ search: { ...search, categoria: event.target.value, pagina: 0 } })}>
          <option value="">Todas as categorias</option>
          {data.categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
        </select>
        <Button variant="imperial" type="submit"><Search /> Buscar</Button>
      </form>
      <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">{data.count} {data.count === 1 ? "videoaula" : "videoaulas"}</p>
      {grouped.length ? (
        <div className="mt-6 space-y-10">
          {grouped.map(({ category, lessons }) => (
            <section key={category.id} aria-labelledby={`video-category-${category.id}`}>
              <h2 id={`video-category-${category.id}`} className="mb-4 border-b border-border pb-3 text-2xl font-semibold md:text-3xl">{category.title}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {lessons.map((lesson) => (
                  <Link key={lesson.id} to="/videoaulas/$aulaId" params={{ aulaId: lesson.id }} className="group overflow-hidden rounded-2xl border border-border bg-card-imperial shadow-card transition-colors hover:border-primary/50">
                    <div className="relative aspect-video overflow-hidden bg-surface">
                      {lesson.cover_url ? <img src={lesson.cover_url} alt={lesson.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]" onError={(event) => { event.currentTarget.hidden = true; }} /> : <div className="grid h-full place-items-center text-primary"><Film className="h-10 w-10" /></div>}
                      <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full border border-primary/50 bg-background/90 text-primary"><Play className="h-5 w-5" /></span>
                    </div>
                    <div className="p-5">
                      <h3 className="break-words text-xl font-semibold">{lesson.title}</h3>
                      <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{lesson.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : <div className="py-20 text-center"><Film className="mx-auto h-12 w-12 text-primary" /><h2 className="mt-5 text-2xl font-semibold">{search.busca || search.categoria ? "Nenhuma aula encontrada" : "Ainda não há aulas publicadas"}</h2><p className="mt-2 text-muted-foreground">{search.busca || search.categoria ? "Tente outro termo ou categoria." : "As videoaulas publicadas aparecerão aqui."}</p></div>}
      {data.count > 12 && <div className="mt-8 flex items-center justify-between gap-4"><Button variant="imperial" disabled={page === 0} onClick={() => navigate({ search: { ...search, pagina: page - 1 } })}>Anterior</Button><span className="text-sm text-muted-foreground">Página {page + 1} de {Math.ceil(data.count / 12)}</span><Button variant="imperial" disabled={(page + 1) * 12 >= data.count} onClick={() => navigate({ search: { ...search, pagina: page + 1 } })}>Próxima</Button></div>}
    </section>
  </>;
}
