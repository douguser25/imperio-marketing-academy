import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsOwner } from "@/hooks/use-admin";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { mayPublishVideo, parseVideoUrl, validateVideoCover, validateVideoFile } from "@/lib/video-rules";

type Lesson = Database["public"]["Tables"]["video_lessons"]["Row"];
const emptyLesson = { title: "", description: "", category_id: "", video_url: "", video_path: "", cover_url: "", cover_path: "", authorized: false, published: false, position: 0 };

export function VideoManager({ initialOpen = false }: { initialOpen?: boolean }) {
  const access = useIsOwner();
  if (access.isPending) return <p className="py-10 text-muted-foreground">Verificando permissões...</p>;
  if (access.error) return <p role="alert">{access.error.message}</p>;
  if (!access.data) return <div className="py-16"><h2 className="text-3xl font-semibold">Acesso restrito</h2><p className="mt-3 text-muted-foreground">Somente o proprietário pode gerenciar e publicar videoaulas.</p></div>;
  return <VideoEditor initialOpen={initialOpen} />;
}

function VideoEditor({ initialOpen }: { initialOpen: boolean }) {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyLesson);
  const [showForm, setShowForm] = useState(initialOpen);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [categoryTitle, setCategoryTitle] = useState("");
  const [categoryEditing, setCategoryEditing] = useState<string | null>(null);
  const data = useQuery({ queryKey: ["video-admin", page], queryFn: async () => {
    const [lessons, categories] = await Promise.all([
      supabase.from("video_lessons").select("*", { count: "exact" }).order("position").order("created_at", { ascending: false }).range(page * 20, page * 20 + 19),
      supabase.from("video_categories").select("*").order("position").order("title").limit(500),
    ]);
    if (lessons.error || categories.error) throw new Error("Não foi possível carregar o gerenciamento.");
    return { lessons: lessons.data, categories: categories.data, count: lessons.count ?? 0 };
  } });
  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onSuccess: async () => {
      await Promise.all([qc.invalidateQueries({ queryKey: ["video-admin"] }), qc.invalidateQueries({ queryKey: ["videos"] })]);
      toast.success("Alterações salvas.");
    },
    onError: (e) => toast.error(e.message),
  });
  function edit(lesson: Lesson) { setEditing(lesson.id); setForm(lesson); setCoverFile(null); setVideoFile(null); setShowForm(true); }
  function save(publish = false) {
    action.mutate(async () => {
      if (!form.title.trim() || !form.category_id) throw new Error("Preencha o título e a categoria.");
      const parsed = form.video_url.trim() ? parseVideoUrl(form.video_url) : null;
      if (form.video_url.trim() && !parsed) throw new Error("Informe um link válido do YouTube, Vimeo ou TikTok.");
      if (!videoFile && !parsed && !form.video_path) throw new Error("Informe um link ou escolha um arquivo de vídeo.");
      if (videoFile) {
        const issue = validateVideoFile(videoFile);
        if (issue) throw new Error(issue);
      }
      if (coverFile) {
        const issue = validateVideoCover(coverFile);
        if (issue) throw new Error(issue);
      }
      if (form.cover_url) {
        try { if (new URL(form.cover_url).protocol !== "https:") throw new Error(); }
        catch { throw new Error("A capa precisa de um endereço HTTPS válido."); }
      }

      const videoExtension = videoFile?.name.toLowerCase().endsWith(".webm") ? "webm" : "mp4";
      const videoPath = videoFile ? `${crypto.randomUUID()}.${videoExtension}` : parsed ? "" : form.video_path;
      const videoUrl = parsed?.url ?? "";
      if ((publish || form.published) && !mayPublishVideo(form.authorized, videoUrl, videoPath)) {
        throw new Error("Confirme a autorização antes de publicar.");
      }

      let coverPath = form.cover_path;
      let uploadedVideo = "";
      let uploadedCover = "";
      try {
        if (videoFile) {
          const contentType = videoFile.type || `video/${videoExtension}`;
          const upload = await supabase.storage.from("video-lessons").upload(videoPath, videoFile, { contentType });
          if (upload.error) throw new Error("Não foi possível enviar o vídeo. Confira o formato e tente novamente.");
          uploadedVideo = videoPath;
        }
        if (coverFile) {
          const extension = coverFile.type === "image/jpeg" ? "jpg" : coverFile.type === "image/png" ? "png" : "webp";
          coverPath = `${crypto.randomUUID()}.${extension}`;
          const upload = await supabase.storage.from("video-covers").upload(coverPath, coverFile, { contentType: coverFile.type });
          if (upload.error) throw new Error("Não foi possível enviar a imagem de capa.");
          uploadedCover = coverPath;
        }
        const values = {
          title: form.title.trim(), description: form.description, category_id: form.category_id,
          video_url: videoUrl, video_path: videoPath, cover_url: form.cover_url.trim(), cover_path: coverPath,
          authorized: form.authorized, published: publish || form.published, position: form.position,
        };
        const result = editing
          ? await supabase.from("video_lessons").update(values).eq("id", editing).select("id").single()
          : await supabase.from("video_lessons").insert(values).select("id").single();
        if (result.error) throw new Error("Não foi possível salvar a videoaula. Verifique os campos e sua permissão.");
      } catch (error) {
        if (uploadedVideo) await supabase.storage.from("video-lessons").remove([uploadedVideo]);
        if (uploadedCover) await supabase.storage.from("video-covers").remove([uploadedCover]);
        throw error;
      }

      if (coverFile && form.cover_path) await supabase.storage.from("video-covers").remove([form.cover_path]);
      if (form.video_path && form.video_path !== videoPath) await supabase.storage.from("video-lessons").remove([form.video_path]);
      setShowForm(false); setEditing(null); setForm(emptyLesson); setCoverFile(null); setVideoFile(null);
    });
  }
  if (data.isPending) return <p className="py-10 text-muted-foreground">Carregando videoaulas...</p>;
  if (data.error) return <div role="alert" className="py-10"><p>{data.error.message}</p><Button className="mt-4" onClick={() => data.refetch()}>Tentar novamente</Button></div>;
  const { lessons, categories, count } = data.data;
  const busy = action.isPending;
  return <div className="space-y-10 py-8">
    <section>
      <h2 className="text-2xl font-semibold">Categorias</h2>
      <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); action.mutate(async () => {
        if (!categoryTitle.trim()) throw new Error("Informe o nome da categoria.");
        const values = { title: categoryTitle.trim() };
        const result = categoryEditing ? await supabase.from("video_categories").update(values).eq("id", categoryEditing).select("id").single() : await supabase.from("video_categories").insert({ ...values, position: categories.length }).select("id").single();
        if (result.error) throw new Error("Não foi possível salvar a categoria.");
        setCategoryTitle(""); setCategoryEditing(null);
      }); }}>
        <Input aria-label="Nome da categoria" maxLength={100} value={categoryTitle} onChange={(e) => setCategoryTitle(e.target.value)} className="max-w-sm" required />
        <Button type="submit" variant="imperial" disabled={busy}><Save /> {categoryEditing ? "Salvar categoria" : "Criar categoria"}</Button>
        {categoryEditing && <Button type="button" variant="ghost" size="icon" aria-label="Cancelar edição da categoria" onClick={() => { setCategoryEditing(null); setCategoryTitle(""); }}><X /></Button>}
      </form>
      <ul className="mt-4 divide-y divide-border">{categories.map((c, i) => <li key={c.id} className="flex flex-wrap items-center gap-2 py-3">
        <span className="min-w-0 flex-1 break-words">{c.title}</span>
        {([-1, 1] as const).map((dir) => <Button key={dir} variant="ghost" size="icon" aria-label={`${dir === -1 ? "Subir" : "Descer"} ${c.title}`} disabled={busy || !categories[i + dir]} onClick={() => action.mutate(async () => {
          const reordered = [...categories]; const other = reordered[i + dir]; if (!other) return;
          reordered[i] = other; reordered[i + dir] = c;
          // Update only ordering: public readers must never be allowed to write it.
          for (let n = 0; n < reordered.length; n++) { const row = reordered[n]; if (!row) continue; const result = await supabase.from("video_categories").update({ position: n }).eq("id", row.id); if (result.error) throw new Error("Não foi possível reorganizar categorias."); }
        })}>{dir === -1 ? <ArrowUp /> : <ArrowDown />}</Button>)}
        <Button variant="ghost" size="icon" aria-label={`Editar categoria ${c.title}`} onClick={() => { setCategoryEditing(c.id); setCategoryTitle(c.title); }}><Pencil /></Button>
        <Button variant="ghost" size="icon" aria-label={`Excluir categoria ${c.title}`} disabled={busy} onClick={() => { if (confirm(`Excluir a categoria ${c.title}? Categorias com aulas não podem ser excluídas.`)) action.mutate(async () => { const result = await supabase.from("video_categories").delete().eq("id", c.id).select("id").single(); if (result.error) throw new Error("Mova ou exclua as aulas desta categoria antes de excluí-la."); }); }}><Trash2 /></Button>
      </li>)}</ul>
    </section>
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">Vídeo Aula <span className="text-muted-foreground">({count})</span></h2><Button variant="hero" aria-label="Adicionar videoaula" onClick={() => { setEditing(null); setCoverFile(null); setVideoFile(null); setForm({ ...emptyLesson, category_id: categories[0]?.id ?? "" }); setShowForm(true); }}><Plus /> Nova videoaula</Button></div>
      {showForm && <form className="mt-6 space-y-5 border-y border-border py-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div className="flex items-center justify-between"><h3 className="text-xl font-semibold">{editing ? "Editar videoaula" : "Nova videoaula"}</h3><Button type="button" variant="ghost" size="icon" aria-label="Fechar formulário" onClick={() => setShowForm(false)}><X /></Button></div>
        <label className="block space-y-2"><span>Nome do vídeo</span><Input required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
        <label className="block space-y-2"><span>Descrição</span><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <div className="grid gap-5 md:grid-cols-2"><label className="block space-y-2"><span>Categoria</span><select required className="h-10 w-full rounded-md border border-input bg-surface px-3 text-foreground" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}><option value="">Selecione uma categoria</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label className="block space-y-2"><span>Ordem da aula</span><Input type="number" value={form.position} onChange={(e) => setForm({ ...form, position: Number(e.target.value) })} /></label></div>
        <label className="block space-y-2"><span>Link do vídeo (YouTube, Vimeo ou TikTok)</span><Input type="url" value={form.video_url} placeholder="https://" onChange={(e) => setForm({ ...form, video_url: e.target.value })} /><span className="block text-sm text-muted-foreground">No TikTok, use o link completo que contém @usuário/video/número.</span></label>
        <div className="space-y-2"><span className="block font-medium">Ou envie um vídeo do aparelho</span><Input aria-label="Arquivo de vídeo" type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={(e) => { const file = e.target.files?.[0]; if (!file) { setVideoFile(null); return; } const issue = validateVideoFile(file); if (issue) { toast.error(issue); e.target.value = ""; setVideoFile(null); return; } setVideoFile(file); }} /><span className="block text-sm text-muted-foreground">{videoFile?.name ?? (form.video_path ? "Vídeo enviado. Escolha outro arquivo para substituí-lo ou informe um link acima." : "MP4 ou WebM, até 500 MB. No iPhone, escolha um arquivo nesses formatos.")}</span></div>
        <label className="block space-y-2"><span>Link da imagem de capa (HTTPS)</span><Input type="url" value={form.cover_url} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} /></label>
        <label className="block space-y-2"><span>Imagem de capa</span><Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (!file) { setCoverFile(null); return; } const issue = validateVideoCover(file); if (issue) { toast.error(issue); e.target.value = ""; setCoverFile(null); return; } setCoverFile(file); }} /><span className="block text-sm text-muted-foreground">{coverFile?.name ?? (form.cover_path ? "Capa enviada. Escolha outra imagem para substituí-la." : "JPG, PNG ou WebP, até 5 MB.")}</span></label>
        <label className="flex items-start gap-3"><input type="checkbox" checked={form.authorized} onChange={(e) => setForm({ ...form, authorized: e.target.checked, published: e.target.checked ? form.published : false })} className="mt-1 accent-primary" /><span>Este vídeo é próprio ou tenho autorização para incorporá-lo.</span></label>
        <label className="flex items-center gap-3"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="accent-primary" /><span>Publicar para os alunos</span></label>
        <div className="flex flex-wrap gap-3"><Button type="submit" variant="imperial" disabled={busy}><Save /> {busy ? "Salvando..." : "Salvar videoaula"}</Button><Button type="button" variant="hero" disabled={busy} onClick={() => save(true)}><Save /> Salvar e publicar</Button></div>
      </form>}
      {!lessons.length && <p className="py-10 text-muted-foreground">Nenhuma videoaula cadastrada.</p>}
      <ul className="mt-6 divide-y divide-border">{lessons.map((l) => <li key={l.id} className="flex flex-wrap items-center gap-3 py-4">
        <div className="min-w-0 flex-1"><h3 className="break-words font-medium">{l.title}</h3><p className="text-sm text-muted-foreground">{categories.find((c) => c.id === l.category_id)?.title} · {l.published ? "Publicada" : "Não publicada"}</p></div>
        <Button variant="imperial" size="sm" disabled={busy || (!l.published && !l.authorized)} onClick={() => action.mutate(async () => { const result = await supabase.from("video_lessons").update({ published: !l.published }).eq("id", l.id).select("id").single(); if (result.error) throw new Error("Não foi possível alterar a publicação."); })}>{l.published ? "Despublicar" : "Publicar"}</Button>
        <Button variant="ghost" size="icon" aria-label={`Editar ${l.title}`} onClick={() => edit(l)}><Pencil /></Button>
        <Button variant="ghost" size="icon" disabled={busy} aria-label={`Excluir ${l.title}`} onClick={() => { if (confirm(`Excluir definitivamente a videoaula ${l.title}?`)) action.mutate(async () => { const result = await supabase.from("video_lessons").delete().eq("id", l.id).select("id").single(); if (result.error) throw new Error("Não foi possível excluir a videoaula."); if (l.cover_path) await supabase.storage.from("video-covers").remove([l.cover_path]); if (l.video_path) await supabase.storage.from("video-lessons").remove([l.video_path]); }); }}><Trash2 /></Button>
      </li>)}</ul>
      {count > 20 && <div className="mt-6 flex items-center justify-between"><Button variant="imperial" disabled={!page} onClick={() => setPage(page - 1)}>Anterior</Button><span>Página {page + 1}</span><Button variant="imperial" disabled={(page + 1) * 20 >= count} onClick={() => setPage(page + 1)}>Próxima</Button></div>}
    </section>
  </div>;
}