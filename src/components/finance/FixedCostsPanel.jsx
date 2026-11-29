import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { Switch } from "@/components/ui/switch";
import { brl } from "@/lib/format";

const CATEGORIES = {
  aluguel: "Aluguel",
  folha: "Folha de pagamento",
  utilidades: "Utilidades",
  software: "Software",
  marketing: "Marketing",
  outros: "Outros",
};

const EMPTY = { name: "", category: "outros", amount: "", notes: "" };

export default function FixedCostsPanel({ title = "Custos fixos", description }) {
  const [costs, setCosts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    base44.entities.FixedCost.list("-created_date", 200).then(setCosts);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        amount: Number(String(form.amount).replace(",", ".")) || 0,
        notes: form.notes || undefined,
      };
      if (editing) {
        await base44.entities.FixedCost.update(editing.id, payload);
        setCosts((prev) => prev.map((item) => (item.id === editing.id ? { ...item, ...payload } : item)));
        toast.success("Custo fixo atualizado");
        setEditing(null);
      } else {
        const created = await base44.entities.FixedCost.create({ ...payload, active: true });
        setCosts((prev) => [created, ...prev]);
        toast.success("Custo fixo cadastrado");
      }
      setForm(EMPTY);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (cost) => {
    setEditing(cost);
    setForm({
      name: cost.name || "",
      category: cost.category || "outros",
      amount: String(cost.amount ?? "").replace(".", ","),
      notes: cost.notes || "",
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setForm(EMPTY);
  };

  const toggle = async (cost, value) => {
    setCosts((prev) => prev.map((item) => (item.id === cost.id ? { ...item, active: value } : item)));
    await base44.entities.FixedCost.update(cost.id, { active: value });
  };

  const remove = async (cost) => {
    if (!window.confirm(`Excluir o custo "${cost.name}"?`)) return;
    setCosts((prev) => prev.filter((item) => item.id !== cost.id));
    await base44.entities.FixedCost.delete(cost.id);
    toast.success("Custo excluído");
  };

  const activeTotal = costs
    .filter((cost) => cost.active !== false)
    .reduce((sum, cost) => sum + Number(cost.amount || 0), 0);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <SectionCard
        title={editing ? "Editar custo fixo" : "Novo custo fixo"}
        description={editing ? `Alterando "${editing.name}"` : "Aluguel, folha, software e afins"}
      >
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="cost-name" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Descrição
            </label>
            <input
              id="cost-name"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Aluguel do ponto"
              className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
          </div>
          <div>
            <label htmlFor="cost-category" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Categoria
            </label>
            <select
              id="cost-category"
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
          <div>
            <label htmlFor="cost-amount" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Valor mensal (R$)
            </label>
            <input
              id="cost-amount"
              value={form.amount}
              onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
              inputMode="decimal"
              placeholder="3500"
              className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !form.name.trim()}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {editing ? "Salvar custo" : "Cadastrar custo"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={cancelEdit}
              className="h-9 w-full rounded-xl border border-border text-[12px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancelar edição
            </button>
          )}
        </form>
      </SectionCard>

      <SectionCard
        title={title}
        description={description || `${brl(activeTotal)} por mês em custos ativos`}
        className="lg:col-span-2"
      >
        {costs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center">
            <Wallet className="mx-auto h-5 w-5 text-slate-300" />
            <p className="mt-2 text-[12.5px] font-semibold text-slate-600">Nenhum custo cadastrado</p>
            <p className="mt-1 text-[11.5px] text-slate-400">Com os custos lançados, o DRE passa a mostrar o resultado real.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {costs.map((cost) => (
              <div key={cost.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-slate-800">{cost.name}</p>
                  <p className="text-[11px] text-slate-400">{CATEGORIES[cost.category] || "Outros"}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-[12.5px] font-semibold text-slate-800">{brl(cost.amount)}</span>
                  <Switch checked={cost.active !== false} onCheckedChange={(value) => toggle(cost, value)} />
                  <button
                    type="button"
                    onClick={() => startEdit(cost)}
                    className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={`Editar ${cost.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(cost)}
                    className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                    aria-label={`Excluir ${cost.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}