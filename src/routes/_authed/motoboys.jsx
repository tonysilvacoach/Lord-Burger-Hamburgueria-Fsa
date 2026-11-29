import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bike, Clock, MapPin, Phone, Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl, formatElapsed, minutesSince, orderTotal, whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/_authed/motoboys")({
  head: () => ({ meta: [{ title: "Motoboys · Entregadores" }] }),
  component: MotoboysPage,
});

const VEHICLES = { moto: "Moto", bike: "Bicicleta", carro: "Carro" };
const EMPTY = { name: "", phone: "", vehicle: "moto", notes: "" };

function MotoboysPage() {
  const { orders, loading } = useReportData();
  const [couriers, setCouriers] = useState([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const now = Date.now();

  useEffect(() => {
    base44.entities.Courier.list("-created_date", 50).then(setCouriers);
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const created = await base44.entities.Courier.create({
        name: form.name.trim(),
        phone: form.phone,
        vehicle: form.vehicle,
        notes: form.notes || undefined,
        active: true,
      });
      setCouriers((prev) => [created, ...prev]);
      setForm(EMPTY);
      setOpen(false);
      toast.success("Entregador cadastrado");
    } catch (error) {
      toast.error("Não foi possível cadastrar o entregador.");
    } finally {
      setSaving(false);
    }
  };

  const [assignments, setAssignments] = useState({});

  const courierOf = (order) => assignments[order.id] ?? order.courier_name ?? "";

  const assignCourier = async (order, courierName) => {
    setAssignments((prev) => ({ ...prev, [order.id]: courierName }));
    await base44.entities.Order.update(order.id, { courier_name: courierName || null });
    toast.success(courierName ? `Entrega atribuída a ${courierName}` : "Entregador removido");
  };

  const toggleActive = async (courier, value) => {
    setCouriers((prev) => prev.map((item) => (item.id === courier.id ? { ...item, active: value } : item)));
    try {
      await base44.entities.Courier.update(courier.id, { active: value });
    } catch (error) {
      toast.error("Não foi possível atualizar o entregador.");
    }
  };

  const inTransit = orders.filter((order) => order.status === "saiu_entrega");

  return (
    <div className="mx-auto max-w-[1380px] space-y-4 px-4 py-5 lg:px-6">
      <SectionCard
        title="Entregadores"
        description="Equipe que leva os pedidos até o cliente"
        bodyClassName="p-0"
        action={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo entregador
          </button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Entregador</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Veículo</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Telefone</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Disponível</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {couriers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum entregador cadastrado ainda.
                </TableCell>
              </TableRow>
            )}
            {couriers.map((courier) => (
              <TableRow key={courier.id}>
                <TableCell>
                  <p className="text-[12.5px] font-semibold text-slate-800">{courier.name}</p>
                  {courier.notes && <p className="text-[11px] text-slate-400">{courier.notes}</p>}
                </TableCell>
                <TableCell className="text-[12px] text-slate-600">{VEHICLES[courier.vehicle] || "—"}</TableCell>
                <TableCell>
                  {courier.phone ? (
                    <a
                      href={whatsappLink(courier.phone)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-emerald-600 hover:underline"
                    >
                      <Phone className="h-3 w-3" />
                      {courier.phone}
                    </a>
                  ) : (
                    <span className="text-[12px] text-slate-400">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Switch checked={courier.active !== false} onCheckedChange={(value) => toggleActive(courier, value)} />
                    <span className={courier.active !== false ? "text-[11px] font-semibold text-emerald-600" : "text-[11px] font-semibold text-slate-400"}>
                      {courier.active !== false ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>

      <SectionCard title="Entregas em andamento" description="Pedidos que já saíram para entrega">
        {loading && <p className="text-[12.5px] text-slate-400">Carregando entregas...</p>}
        {!loading && inTransit.length === 0 && (
          <p className="text-[12.5px] text-slate-400">Nenhuma entrega em andamento agora.</p>
        )}
        <div className="divide-y divide-slate-100">
          {inTransit.map((order) => (
            <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-slate-800">
                  #{order.number} · {order.customer_name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                  <MapPin className="h-3 w-3" />
                  {order.address?.street}, {order.address?.number} · {order.address?.district}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={courierOf(order)}
                  onChange={(event) => assignCourier(order, event.target.value)}
                  aria-label={`Entregador do pedido ${order.number}`}
                  className="h-7 rounded-lg border border-border bg-white px-2 text-[11px] font-semibold text-slate-600 outline-none focus:border-primary/40"
                >
                  <option value="">Entregador...</option>
                  {couriers
                    .filter((courier) => courier.active !== false)
                    .map((courier) => (
                      <option key={courier.id} value={courier.name}>
                        {courier.name}
                      </option>
                    ))}
                </select>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500">
                  <Clock className="h-3 w-3" />
                  {formatElapsed(minutesSince(order.placed_at, now))}
                </span>
                <span className="text-[12.5px] font-bold text-slate-900">{brl(orderTotal(order))}</span>
                <a
                  href={whatsappLink(order.phone)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-7 items-center gap-1 rounded-lg bg-emerald-500 px-2 text-[11px] font-bold text-white transition hover:bg-emerald-600"
                >
                  <Bike className="h-3 w-3" />
                  Contatar
                </a>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">Novo entregador</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label htmlFor="courier-name" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Nome
              </label>
              <input
                id="courier-name"
                value={form.name}
                onChange={(event) => set("name", event.target.value)}
                placeholder="Ex.: Jonas Silva"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="courier-phone" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Telefone
                </label>
                <input
                  id="courier-phone"
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  placeholder="(61) 9 9999-0000"
                  className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                />
              </div>
              <div>
                <label htmlFor="courier-vehicle" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  Veículo
                </label>
                <select
                  id="courier-vehicle"
                  value={form.vehicle}
                  onChange={(event) => set("vehicle", event.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40"
                >
                  {Object.entries(VEHICLES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="courier-notes" className="mb-1 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Observação
              </label>
              <input
                id="courier-notes"
                value={form.notes}
                onChange={(event) => set("notes", event.target.value)}
                placeholder="Turno da noite, terça a domingo"
                className="h-10 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
              />
            </div>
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
                className="h-10 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
              >
                {saving ? "Salvando..." : "Cadastrar"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}