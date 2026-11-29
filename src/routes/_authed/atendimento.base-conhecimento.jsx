import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import AtendimentoTabs from "@/components/atendimento/AtendimentoTabs";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/atendimento/base-conhecimento")({
  head: () => ({ meta: [{ title: "Atendimento · Base de conhecimento" }] }),
  component: KnowledgePage,
});

const CATEGORIES = {
  entrega: "Entrega",
  pagamento: "Pagamento",
  cardapio: "Cardápio",
  horarios: "Horários",
  geral: "Geral",
};

const EMPTY = { question: "", answer: "", category: "geral" };

function KnowledgePage() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.KnowledgeEntry.list("-created_date", 200).then(setEntries);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) return;
    setSaving(true);
    try {
      const created = await base44.entities.KnowledgeEntry.create({ ...form, active: true });
      setEntries((prev) => [created, ...prev]);
      setForm(EMPTY);
      toast.success("Resposta adicionada à base");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (entry, value) => {
    setEntries((prev) => prev.map((item) => (item.id === entry.id ? { ...item, active: value } : item)));
    await base44.entities.KnowledgeEntry.update(entry.id, { active: value });
  };

  const remove = async (entry) => {
    if (!window.confirm("Excluir esta resposta da base?")) return;
    setEntries((prev) => prev.filter((item) => item.id !== entry.id));
    await base44.entities.KnowledgeEntry.delete(entry.id);
    toast.success("Resposta excluída");
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <AtendimentoTabs />
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Nova resposta" description="A IA usa este conteúdo para responder">
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="kb-question" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Pergunta do cliente
              </label>
              <input
                id="kb-question"
                value={form.question}
                onChange={(event) => setForm((prev) => ({ ...prev, question: event.target.value }))}
                placeholder="Vocês entregam no centro?"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="kb-answer" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Resposta oficial
              </label>
              <textarea
                id="kb-answer"
                value={form.answer}
                onChange={(event) => setForm((prev) => ({ ...prev, answer: event.target.value }))}
                rows={4}
                placeholder="Sim, entregamos no centro com taxa de R$ 8 e prazo de 40 minutos."
                className="w-full resize-none rounded-xl border border-border px-3 py-2 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="kb-category" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Categoria
              </label>
              <select
                id="kb-category"
                value={form.category}
                onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
              >
                {Object.entries(CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar resposta
            </button>
          </form>
        </SectionCard>

        <SectionCard
          title="Conhecimento da loja"
          description={`${entries.length} respostas cadastradas`}
          className="lg:col-span-2"
        >
          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
              <BookOpen className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-2 text-[12.5px] font-semibold text-slate-600">Base vazia</p>
              <p className="mt-1 text-[11.5px] text-slate-400">
                Cadastre as respostas mais frequentes para a IA atender sem depender de você.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry) => (
                <div key={entry.id} className="rounded-xl border border-border px-3 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-slate-800">{entry.question}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">{entry.answer}</p>
                      <span className={cn("mt-1.5 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500")}>
                        {CATEGORIES[entry.category] || "Geral"}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Switch checked={entry.active !== false} onCheckedChange={(value) => toggle(entry, value)} />
                      <button
                        type="button"
                        onClick={() => remove(entry)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                        aria-label="Excluir resposta"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}