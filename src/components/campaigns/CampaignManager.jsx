import { useEffect, useState } from "react";
import { Pause, Play, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_META = {
  rascunho: { label: "Rascunho", className: "bg-slate-100 text-slate-500" },
  ativo: { label: "Ativo", className: "bg-emerald-50 text-emerald-600" },
  pausado: { label: "Pausado", className: "bg-amber-50 text-amber-600" },
  concluido: { label: "Concluído", className: "bg-sky-50 text-sky-600" },
};

const AUDIENCES = {
  todos: "Todos os clientes",
  novos: "Clientes novos",
  recorrentes: "Recorrentes",
  inativos: "Inativos há 30 dias",
};

const EMPTY_FORM = {
  name: "",
  audience: "todos",
  message: "",
  discount: "",
  budget: "",
  scheduled_date: "",
};

export default function CampaignManager({ kind, description, emptyHint }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    let active = true;
    base44.entities.Campaign.filter({ kind }).then((records) => {
      if (!active) return;
      setItems(records);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [kind]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const created = await base44.entities.Campaign.create({
        kind,
        name: form.name.trim(),
        status: "rascunho",
        audience: kind === "disparo" ? form.audience : undefined,
        message: form.message || undefined,
        discount: form.discount ? Number(form.discount) : undefined,
        budget: form.budget ? Number(form.budget) : undefined,
        scheduled_date: form.scheduled_date || undefined,
      });
      setItems((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setOpen(false);
      toast.success("Campanha criada");
    } catch (error) {
      toast.error("Não foi possível criar a campanha.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (campaign) => {
    const next = campaign.status === "ativo" ? "pausado" : "ativo";
    setItems((prev) => prev.map((item) => (item.id === campaign.id ? { ...item, status: next } : item)));
    try {
      await base44.entities.Campaign.update(campaign.id, { status: next });
    } catch (error) {
      toast.error("Não foi possível atualizar a campanha.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[560px] text-[12px] text-slate-400">{description}</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600"
        >
          <Plus className="h-3.5 w-3.5" />
          Nova campanha
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Campanha</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">
                {kind === "trafego" ? "Investimento" : kind === "social" ? "Publicação" : "Público"}
              </TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando campanhas...
                </TableCell>
              </TableRow>
            )}
            {!loading && items.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  {emptyHint}
                </TableCell>
              </TableRow>
            )}
            {items.map((campaign) => {
              const status = STATUS_META[campaign.status] ?? STATUS_META.rascunho;
              return (
                <TableRow key={campaign.id}>
                  <TableCell>
                    <p className="text-[12.5px] font-semibold text-slate-800">{campaign.name}</p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                      {campaign.message || (campaign.discount ? `${campaign.discount}% de desconto` : "—")}
                    </p>
                  </TableCell>
                  <TableCell className="text-[12px] text-slate-600">
                    {kind === "trafego"
                      ? campaign.budget
                        ? `${brl(campaign.budget)}/dia`
                        : "—"
                      : kind === "social"
                        ? campaign.scheduled_date
                          ? new Date(`${campaign.scheduled_date}T12:00:00`).toLocaleDateString("pt-BR")
                          : "sem data"
                        : AUDIENCES[campaign.audience] || "Todos os clientes"}
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-full px-2 py-1 text-[11px] font-bold", status.className)}>
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(campaign)}
                      aria-label={campaign.status === "ativo" ? "Pausar campanha" : "Ativar campanha"}
                      className="inline-flex h-7 items-center gap-1 rounded-lg border border-border px-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      {campaign.status === "ativo" ? (
                        <>
                          <Pause className="h-3 w-3" /> Pausar
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" /> Ativar
                        </>
                      )}
                    </button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[460px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Nova campanha</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="campaign-name" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Nome da campanha
              </label>
              <input
                id="campaign-name"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder={kind === "trafego" ? "Ex.: Combo do dia" : kind === "social" ? "Ex.: Reels do combo" : "Ex.: Volta a pedir"}
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>

            {kind === "disparo" && (
              <div>
                <label htmlFor="campaign-audience" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Público
                </label>
                <select
                  id="campaign-audience"
                  value={form.audience}
                  onChange={(event) => set("audience", event.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
                >
                  {Object.entries(AUDIENCES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {kind === "trafego" && (
              <div>
                <label htmlFor="campaign-budget" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Investimento diário (R$)
                </label>
                <input
                  id="campaign-budget"
                  type="number"
                  min="0"
                  value={form.budget}
                  onChange={(event) => set("budget", event.target.value)}
                  placeholder="20"
                  className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                />
              </div>
            )}

            <div>
              <label htmlFor="campaign-message" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                {kind === "social" ? "Legenda da publicação" : "Mensagem"}
              </label>
              <textarea
                id="campaign-message"
                rows={3}
                value={form.message}
                onChange={(event) => set("message", event.target.value)}
                placeholder="Oi! Sentimos sua falta. Use o cupom VOLTEI15 e volte a pedir hoje."
                className="w-full rounded-xl border border-border p-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>

            {kind !== "trafego" && (
              <div className={kind === "social" ? "" : "grid grid-cols-2 gap-3"}>
                {kind === "disparo" && (
                  <div>
                    <label htmlFor="campaign-discount" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      Desconto (%)
                    </label>
                    <input
                      id="campaign-discount"
                      type="number"
                      min="0"
                      value={form.discount}
                      onChange={(event) => set("discount", event.target.value)}
                      placeholder="15"
                      className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                    />
                  </div>
                )}
                <div className={kind === "social" ? "" : undefined}>
                  <label htmlFor="campaign-date" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                    Data
                  </label>
                  <input
                    id="campaign-date"
                    type="date"
                    value={form.scheduled_date}
                    onChange={(event) => set("scheduled_date", event.target.value)}
                    className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                  />
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-10 rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || !form.name.trim()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {saving ? "Salvando..." : "Criar campanha"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}