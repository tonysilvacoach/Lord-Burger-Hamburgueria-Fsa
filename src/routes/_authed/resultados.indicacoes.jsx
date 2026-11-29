import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Gift, Store, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import useStoreConfig from "@/lib/storeConfig";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { brl, whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/_authed/resultados/indicacoes")({
  head: () => ({ meta: [{ title: "Resultados · Indicações" }] }),
  component: IndicacoesPage,
});

const STATUS = {
  convite: { label: "Convite enviado", className: "bg-amber-50 text-amber-700" },
  teste: { label: "Em teste", className: "bg-sky-50 text-sky-700" },
  convertido: { label: "Convertido", className: "bg-emerald-50 text-emerald-700" },
};

const EMPTY = { store_name: "", contact: "", phone: "" };

function IndicacoesPage() {
  const { config } = useStoreConfig();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    base44.entities.Referral.list("-created_date", 100).then(setItems);
  }, []);

  const bonus = Number(config?.referral_bonus ?? 420);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.store_name.trim()) return;
    const created = await base44.entities.Referral.create({
      store_name: form.store_name.trim(),
      contact: form.contact,
      phone: form.phone,
      status: "convite",
      reward: 0,
    });
    setItems((prev) => [created, ...prev]);
    setForm(EMPTY);
    toast.success("Indicação registrada");
  };

  const changeStatus = async (item, status) => {
    const reward = status === "convertido" ? bonus : 0;
    setItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, status, reward } : row)));
    await base44.entities.Referral.update(item.id, { status, reward });
    toast.success(`Indicação de ${item.store_name} atualizada`);
  };

  const remove = async (item) => {
    if (!window.confirm(`Excluir a indicação de ${item.store_name}?`)) return;
    setItems((prev) => prev.filter((row) => row.id !== item.id));
    await base44.entities.Referral.delete(item.id);
    toast.success("Indicação excluída");
  };

  const converted = items.filter((item) => item.status === "convertido");
  const credit = converted.reduce((sum, item) => sum + Number(item.reward || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Indicações" value={items.length} hint="restaurantes convidados" icon={Users} />
        <StatCard label="Convertidas" value={converted.length} hint="lojas assinantes" icon={Store} tone="emerald" />
        <StatCard label="Crédito acumulado" value={brl(credit)} hint={`${brl(bonus)} por loja`} icon={Gift} tone="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Indicar um restaurante" description="Registre o convite e acompanhe a conversão">
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="ref-store" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Nome da loja
              </label>
              <input
                id="ref-store"
                value={form.store_name}
                onChange={(event) => setForm((prev) => ({ ...prev, store_name: event.target.value }))}
                placeholder="Ex.: Lord Burger"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="ref-contact" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Responsável
              </label>
              <input
                id="ref-contact"
                value={form.contact}
                onChange={(event) => setForm((prev) => ({ ...prev, contact: event.target.value }))}
                placeholder="Nome do dono"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div>
              <label htmlFor="ref-phone" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                WhatsApp
              </label>
              <input
                id="ref-phone"
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="(61) 9 9999-0000"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <button
              type="submit"
              disabled={!form.store_name.trim()}
              className="h-10 w-full rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
            >
              Registrar indicação
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Lojas indicadas" description="Status de cada convite" className="lg:col-span-2" bodyClassName="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="text-[11px] uppercase tracking-wide">Loja</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wide">Contato</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-right text-[11px] uppercase tracking-wide">Crédito</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-[12.5px] text-slate-400">
                    Nenhuma indicação registrada ainda.
                  </TableCell>
                </TableRow>
              )}
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{item.store_name}</TableCell>
                  <TableCell className="text-[12px] text-slate-500">
                    {item.contact || "—"}
                    {item.phone && (
                      <a
                        href={whatsappLink(item.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-1 text-[11px] font-semibold text-emerald-600 hover:underline"
                      >
                        WhatsApp
                      </a>
                    )}
                  </TableCell>
                  <TableCell>
                    <select
                      value={item.status}
                      onChange={(event) => changeStatus(item, event.target.value)}
                      className={`h-8 rounded-lg px-2 text-[11px] font-bold outline-none ${STATUS[item.status]?.className || ""}`}
                    >
                      {Object.entries(STATUS).map(([value, meta]) => (
                        <option key={value} value={value}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="text-right text-[12.5px] font-semibold text-slate-800">{brl(item.reward || 0)}</TableCell>
                  <TableCell className="text-right">
                    <button
                      type="button"
                      onClick={() => remove(item)}
                      className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                      aria-label={`Excluir ${item.store_name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      </div>
    </div>
  );
}