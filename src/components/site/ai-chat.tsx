import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Bot, History, LoaderCircle, Minimize2, Plus, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import {
  createAiConversation,
  type AiChatMessage,
  type AiConversation,
} from "@/lib/ai-chat-history";
import { useServerFn } from "@tanstack/react-start";
import { askImperiaAi, getMyAiCredits } from "@/lib/ai.functions";
import { supabase } from "@/integrations/supabase/client";

async function persistConversation(userId: string, conversation: AiConversation) {
  if (conversation.messages.length <= 1) return;
  const { error } = await supabase.from("ai_conversations").upsert({
    id: conversation.id, user_id: userId, title: conversation.title,
    messages: conversation.messages as unknown as never, updated_at: conversation.updatedAt,
  });
  if (error) console.error("[IMPERIA AI] save conversation failed", error.message);
}

const assistantIntro = "Olá! Sou a IMPERIA AI. Como posso ajudar com marketing, negócios ou seus estudos hoje?";

function newMessage(role: AiChatMessage["role"], content: string): AiChatMessage {
  return { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, role, content, createdAt: new Date().toISOString() };
}

export function AiChat() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState<AiConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [credits, setCredits] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const ask = useServerFn(askImperiaAi);
  const fetchCredits = useServerFn(getMyAiCredits);
  const userId = user?.id ?? null;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      let saved: AiConversation[] = [];
      if (userId) {
        const { data, error } = await supabase.from("ai_conversations")
          .select("id,title,updated_at,messages").order("updated_at", { ascending: false }).limit(30);
        if (error) console.error("[IMPERIA AI] load conversations failed", error.message);
        saved = (data ?? []).map((row) => ({ id: row.id, title: row.title, updatedAt: row.updated_at, messages: (row.messages as unknown as AiChatMessage[]) ?? [] }));
      }
      if (cancelled) return;
      const initial = [createAiConversation(assistantIntro), ...saved];
      setConversations(initial);
      setActiveId(initial[0]?.id ?? null);
    }
    void load();
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (!userId || !open) return;
    fetchCredits().then((r) => setCredits(r.credits)).catch(() => setCredits(null));
  }, [userId, open, fetchCredits]);

  const activeConversation = conversations.find((item) => item.id === activeId) ?? null;

  useEffect(() => {
    if (open && !minimized) endRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [activeConversation?.messages.length, open, minimized, sending]);

  function startConversation() {
    const conversation = createAiConversation(assistantIntro);
    setConversations((current) => [conversation, ...current].slice(0, 30));
    setActiveId(conversation.id);
    setDraft("");
    setShowHistory(false);
    setMinimized(false);
  }

  function updateActiveConversation(message: AiChatMessage, titleFrom?: string) {
    if (!activeId) return;
    setConversations((current) => current.map((conversation) => {
      if (conversation.id !== activeId) return conversation;
      const title = titleFrom && conversation.messages.length <= 1
        ? titleFrom.slice(0, 54)
        : conversation.title;
      return { ...conversation, title, updatedAt: message.createdAt, messages: [...conversation.messages, message].slice(-100) };
    }));
  }

  async function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!user || !activeConversation || !message || sending) return;

    const conversationId = activeConversation.id;
    const sentAt = newMessage("user", message);
    const priorMessages = activeConversation.messages
      .filter((item) => item.content.trim())
      .slice(-11)
      .map(({ role, content }) => ({ role, content }));
    setDraft("");
    setSending(true);
    setConversations((current) => current.map((conversation) => conversation.id === conversationId
      ? { ...conversation, title: conversation.messages.length <= 1 ? message.slice(0, 54) : conversation.title, updatedAt: sentAt.createdAt, messages: [...conversation.messages, sentAt].slice(-100) }
      : conversation));

    try {
      const result = await ask({ data: { message, history: [...priorMessages, { role: "user", content: message }] } });
      if (typeof result.credits === "number") setCredits(result.credits);
      if (!result.ok) throw new Error(result.error);
      const answer = newMessage("assistant", result.reply);
      const base = activeConversation;
      const finalConversation: AiConversation = {
        ...base,
        title: base.messages.length <= 1 ? message.slice(0, 54) : base.title,
        updatedAt: answer.createdAt,
        messages: [...base.messages, sentAt, answer].slice(-100),
      };
      setConversations((current) => current.map((conversation) => conversation.id === conversationId ? finalConversation : conversation));
      if (user) await persistConversation(user.id, finalConversation);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Tente novamente em instantes.";
      updateConversationById(conversationId, newMessage("assistant", `Não consegui concluir sua solicitação. ${detail}`));
    } finally {
      setSending(false);
    }
  }

  function updateConversationById(id: string, message: AiChatMessage) {
    setConversations((current) => current.map((conversation) => conversation.id === id
      ? { ...conversation, updatedAt: message.createdAt, messages: [...conversation.messages, message].slice(-100) }
      : conversation));
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Assistente de inteligência artificial"
          className={cn(
            "flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl shadow-black/30 transition-all duration-200 sm:w-[min(25rem,calc(100vw-3rem))]",
            minimized ? "h-[4.25rem]" : "h-[min(36rem,calc(100dvh-7rem))]",
          )}
        >
          <header className="flex shrink-0 items-center gap-2 border-b border-border bg-surface px-3 py-3 sm:gap-3 sm:px-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary sm:h-10 sm:w-10">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Assistente Império</p>
              <p className="text-xs text-muted-foreground">{user ? "IMPERIA AI" : "Entre para conversar"}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Nova conversa" title="Nova conversa" onClick={startConversation} className="h-8 w-8 shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label={minimized ? "Expandir chat" : "Minimizar chat"} title={minimized ? "Expandir" : "Minimizar"} onClick={() => setMinimized((value) => !value)} className="h-8 w-8 shrink-0">
              <Minimize2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Fechar chat" title="Fechar chat" onClick={() => setOpen(false)} className="h-8 w-8 shrink-0">
              <X className="h-4 w-4" />
            </Button>
          </header>

          {!minimized && (
            <>
              <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2">
                <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" aria-expanded={showHistory} onClick={() => setShowHistory((value) => !value)}>
                  <History className="h-4 w-4" /> Histórico
                </Button>
                <span className="text-xs text-muted-foreground" aria-label="Créditos disponíveis">
                  Créditos: {credits === null ? "—" : credits}
                </span>
              </div>

              {showHistory ? (
                <div className="min-h-0 flex-1 overflow-y-auto p-3" aria-label="Histórico de conversas">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Suas conversas</p>
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={startConversation}><Plus className="h-3.5 w-3.5" /> Nova</Button>
                  </div>
                  {conversations.map((conversation) => (
                    <button key={conversation.id} type="button" onClick={() => { setActiveId(conversation.id); setShowHistory(false); }} className={cn("mb-1 w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent", conversation.id === activeId && "bg-accent")}>
                      <span className="block truncate font-medium">{conversation.title}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{conversation.messages.length} mensagens</span>
                    </button>
                  ))}
                  {!conversations.length && <p className="p-3 text-sm text-muted-foreground">Nenhuma conversa salva ainda.</p>}
                </div>
              ) : (
                <>
                  <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" role="log" aria-live="polite" aria-relevant="additions text">
                    {activeConversation?.messages.map((message) => (
                      <div key={message.id} className={cn("flex gap-2.5", message.role === "user" && "flex-row-reverse")}>
                        {message.role === "assistant" && <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"><Bot className="h-4 w-4" aria-hidden="true" /></span>}
                        <p className={cn("max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed", message.role === "user" ? "rounded-tr-sm bg-primary text-primary-foreground" : "rounded-tl-sm bg-surface text-foreground")}>{message.content}</p>
                      </div>
                    ))}
                    {sending && <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status"><LoaderCircle className="h-4 w-4 animate-spin" /> A IMPERIA AI está respondendo…</div>}
                    <div ref={endRef} />
                  </div>
                  <div className="shrink-0 border-t border-border p-3">
                    {!user ? (
                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-center text-sm">
                        <p className="text-muted-foreground">Entre na sua conta para conversar com a IA.</p>
                        <Button asChild variant="imperial" size="sm" className="mt-2"><Link to="/auth" search={{ redirect: undefined }}>Entrar</Link></Button>
                      </div>
                    ) : credits === 0 ? (
                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-center text-sm text-muted-foreground">
                        Seus 20 créditos de hoje acabaram. Eles voltam à meia-noite (horário de Brasília). Seu histórico continua salvo.
                      </div>
                    ) : (
                      <form onSubmit={submitQuestion} className="flex items-end gap-2">
                        <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escreva sua pergunta…" aria-label="Digite sua pergunta" rows={2} maxLength={4000} disabled={sending} className="max-h-28 min-h-11 resize-none" />
                        <Button type="submit" size="icon" variant="hero" aria-label="Enviar pergunta" disabled={sending || !draft.trim()} className="h-11 w-11 shrink-0">
                          {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </Button>
                      </form>
                    )}
                    <p className="mt-2 text-center text-[10px] text-muted-foreground">Histórico salvo na sua conta · 20 créditos por dia</p>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}
      <Button type="button" variant="hero" size="icon" className="h-14 w-14 rounded-full shadow-gold" aria-label={open ? "Fechar assistente de IA" : "Abrir assistente de IA"} aria-expanded={open} onClick={() => { setOpen((value) => !value); setMinimized(false); }}>
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </Button>
    </div>
  );
}
