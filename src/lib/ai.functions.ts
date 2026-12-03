import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SYSTEM_PROMPT = `Você é a IMPERIA AI, assistente educacional do IMPÉRIO DIGITAL (Império Marketing Academy).
Ajude alunos com marketing digital, vendas, tráfego, copywriting, redes sociais, empreendedorismo e IA.
Seja claro, prático e didático. Nunca prometa ganhos garantidos. Não venda produtos.
Responda no idioma do aluno (padrão: português do Brasil).`;

const input = z.object({
  message: z.string().trim().min(1).max(4000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).max(12),
});

function brasiliaToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export const getMyAiCredits = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("my_ai_credits");
    if (error) throw new Error("Não foi possível carregar seus créditos.");
    return { credits: data ?? 0 };
  });

export const askImperiaAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const day = brasiliaToday();
    const { data: remaining, error } = await supabaseAdmin.rpc("consume_ai_credit", { _user_id: context.userId });
    if (error) {
      console.error("consume_ai_credit", error.message);
      return { ok: false as const, error: "Não foi possível verificar seus créditos.", credits: null };
    }
    if (remaining < 0) return { ok: false as const, error: "Seus créditos de hoje acabaram. Eles voltam para 20 à meia-noite (Brasília).", credits: 0 };

    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions: SYSTEM_PROMPT,
        input: data.history.map((m) => ({ role: m.role, content: m.content })),
      });
      let reply = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") reply += event.delta;
      }
      if (!reply.trim()) throw new Error("empty reply");
      return { ok: true as const, reply, credits: remaining };
    } catch (err) {
      console.error("IMPERIA AI failed", err);
      const { data: refunded } = await supabaseAdmin.rpc("refund_ai_credit", { _user_id: context.userId, _day: day });
      return { ok: false as const, error: "A IMPERIA AI não conseguiu responder agora. Nenhum crédito foi descontado.", credits: refunded ?? remaining + 1 };
    }
  });

export const ownerSetAiCredits = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ email: z.string().email(), balance: z.number().int().min(0).max(10000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("owner_set_ai_credits", { _email: data.email, _balance: data.balance });
    if (error) return { ok: false as const, error: error.message.includes("not found") ? "Usuário não encontrado." : "Sem permissão ou valor inválido." };
    return { ok: true as const };
  });
