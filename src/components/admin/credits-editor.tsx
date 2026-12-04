import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ownerSetAiCredits } from "@/lib/ai.functions";

export function CreditsEditor() {
  const setCredits = useServerFn(ownerSetAiCredits);
  const [email, setEmail] = useState("");
  const [balance, setBalance] = useState("20");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(balance);
    if (!Number.isInteger(value) || value < 0) { toast.error("Informe um número inteiro."); return; }
    setBusy(true);
    try {
      const result = await setCredits({ data: { email: email.trim(), balance: value } });
      if (result.ok) toast.success("Créditos atualizados."); else toast.error(result.error);
    } catch { toast.error("Não foi possível atualizar."); } finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="max-w-lg space-y-3 rounded-2xl border border-border bg-surface p-5">
      <h2 className="font-display text-lg font-semibold">Créditos da IMPERIA AI</h2>
      <p className="text-sm text-muted-foreground">Cada aluno recebe 20 créditos por dia, que voltam para 20 à meia-noite (Brasília). Aqui você pode ajustar o saldo de hoje de um aluno.</p>
      <Input type="email" required placeholder="E-mail do aluno" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Input type="number" min={0} max={10000} required value={balance} onChange={(e) => setBalance(e.target.value)} />
      <Button type="submit" variant="imperial" disabled={busy}>{busy ? "Salvando…" : "Salvar saldo"}</Button>
    </form>
  );
}
