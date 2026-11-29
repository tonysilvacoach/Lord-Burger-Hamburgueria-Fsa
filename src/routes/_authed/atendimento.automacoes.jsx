import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import AtendimentoTabs from "@/components/atendimento/AtendimentoTabs";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authed/atendimento/automacoes")({
  head: () => ({ meta: [{ title: "Atendimento · Automações" }] }),
  component: AutomationsPage,
});

const TRIGGERS = {
  novo_pedido: "Novo pedido criado",
  pedido_pronto: "Pedido ficou pronto",
  saiu_entrega: "Pedido saiu para entrega",
  carrinho_abandonado: "Carrinho abandonado",
  cliente_inativo: "Cliente inativo",
};

const EMPTY = { name: "", trigger: "novo_pedido", message: "", delay_minutes: 0 };

function AutomationsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.Automation.list("-created_date", 100).then(setItems);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    setSaving(true);
    try {
      const created = await base44.entities.Automation.create({
        ...form,
        delay_minutes: Number(form.delay_minutes) || 0,
        channel: "whatsapp",
        active: true,
      });
      setItems((prev) => [created, ...prev]);
      setForm(EMPTY);
      toast.success("Automação criada");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item, value) => {
    setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, active: value } : row)));
    await base44.entities.Automation.update(item.id, { active: value });
  };

  const remove = async (item) => {
    if (!window.confirm(`Excluir a automação "${item.name}"?`)) return;
    setItems((prev) => prev.filter((row) => row.id !== item.id));
    await base44.entities.Automation.delete(item.id);
    toast.success("Automação excluída");
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <AtendimentoTabs />
      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Nova automação" description="Mensagem automática por evento">
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="auto-name" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Nome
              </label>
              <input
                id="auto-name"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Avisar quando sair para entrega"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="auto-trigger" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Quando acontecer
              </label>
              <select
                id="auto-trigger"
                value={form.trigger}
                onChange={(event) => setForm((prev) => ({ ...prev, trigger: event.target.value }))}
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
              >
                {Object.entries(TRIGGERS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="auto-message" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Mensagem
              </label>
              <textarea
                id="auto-message"
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                rows={3}
                placeholder="Oi {{cliente}}! Seu pedido #{{numero}} acabou de sair para entrega."
                className="w-full resize-none rounded-xl border border-border px-3 py-2 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="auto-delay" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Espera antes de enviar (min)
              </label>
              <input
                id="auto-delay"
                value={form.delay_minutes}
                onChange={(event) => setForm((prev) => ({ ...prev, delay_minutes: event.target.value }))}
                inputMode="numeric"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              Criar automação
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Automações ativas" description={`${items.length} fluxos cadastrados`} className="lg:col-span-2">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
              <Zap className="mx-auto h-5 w-5 text-slate-300" />
              <p className="mt-2 text-[12.5px] font-semibold text-slate-600">Nenhuma automação ainda</p>
              <p className="mt-1 text-[11.5px] text-slate-400">
                Crie avisos automáticos para reduzir ligações no balcão.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="rounded-xl border border-border px-3 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {TRIGGERS[item.trigger] || item.trigger}
                        {Number(item.delay_minutes) > 0 ? ` · após ${item.delay_minutes} min` : ""}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11.5px] text-slate-500">{item.message}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Switch checked={item.active !== false} onCheckedChange={(value) => toggle(item, value)} />
                      <button
                        type="button"
                        onClick={() => remove(item)}
                        className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                        aria-label={`Excluir ${item.name}`}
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