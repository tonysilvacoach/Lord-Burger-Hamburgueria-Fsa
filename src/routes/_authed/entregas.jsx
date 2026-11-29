import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ZoneTable from "@/components/delivery/ZoneTable";
import ZoneDialog from "@/components/delivery/ZoneDialog";
import SectionCard from "@/components/common/SectionCard";
import useStoreConfig from "@/lib/storeConfig";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authed/entregas")({ component: DeliveryPage });

function DeliveryPage() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { config, save } = useStoreConfig();
  const [form, setForm] = useState({ min_order: "", free_delivery_above: "" });

  useEffect(() => {
    base44.entities.DeliveryZone.list("-created_date", 100).then((items) => {
      setZones(items);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!config) return;
    setForm({
      min_order: String(config.min_order ?? ""),
      free_delivery_above: String(config.free_delivery_above ?? ""),
    });
  }, [config]);

  const openNew = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (zone) => {
    setEditing(zone);
    setDialogOpen(true);
  };

  const saveZone = async (values, zone) => {
    if (zone) {
      await base44.entities.DeliveryZone.update(zone.id, values);
      setZones((prev) => prev.map((item) => (item.id === zone.id ? { ...item, ...values } : item)));
      toast.success("Zona de entrega atualizada");
      return;
    }
    const created = await base44.entities.DeliveryZone.create(values);
    setZones((prev) => [created, ...prev]);
    toast.success("Zona de entrega criada");
  };

  const toggle = async (zone, value) => {
    setZones((prev) => prev.map((item) => (item.id === zone.id ? { ...item, active: value } : item)));
    await base44.entities.DeliveryZone.update(zone.id, { active: value });
    toast.success(value ? `"${zone.name}" ativada` : `"${zone.name}" pausada`);
  };

  const remove = async (zone) => {
    if (!window.confirm(`Excluir a zona "${zone.name}"?`)) return;
    setZones((prev) => prev.filter((item) => item.id !== zone.id));
    await base44.entities.DeliveryZone.delete(zone.id);
    toast.success("Zona excluída");
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    await save({
      min_order: Number(String(form.min_order).replace(",", ".")) || 0,
      free_delivery_above: Number(String(form.free_delivery_above).replace(",", ".")) || 0,
    });
    toast.success("Regras de entrega atualizadas");
  };

  return (
    <div className="mx-auto max-w-[1380px] space-y-5 px-4 py-5 lg:px-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-[14px] font-bold text-slate-900">Bairros e taxas de entrega</h2>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" />
              Nova zona
            </button>
          </div>

          {loading && <p className="text-[12.5px] text-slate-400">Carregando zonas...</p>}

          {!loading && zones.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-10 text-center">
              <p className="text-[13px] font-semibold text-slate-600">Nenhuma zona cadastrada</p>
              <p className="mt-1 text-[12px] text-slate-400">Defina taxa e prazo por região de entrega.</p>
            </div>
          )}

          {!loading && zones.length > 0 && (
            <ZoneTable zones={zones} onToggle={toggle} onDelete={remove} onEdit={openEdit} />
          )}
        </div>

        <SectionCard title="Regras gerais" description="Aplicadas em toda a loja">
          <form onSubmit={saveSettings} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="min-order">Pedido mínimo (R$)</Label>
              <Input
                id="min-order"
                value={form.min_order}
                onChange={(event) => setForm((prev) => ({ ...prev, min_order: event.target.value }))}
                inputMode="decimal"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="free-delivery">Frete grátis acima de (R$)</Label>
              <Input
                id="free-delivery"
                value={form.free_delivery_above}
                onChange={(event) => setForm((prev) => ({ ...prev, free_delivery_above: event.target.value }))}
                inputMode="decimal"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-[12.5px] font-bold text-white transition hover:bg-slate-800"
            >
              <Save className="h-3.5 w-3.5" />
              Salvar regras
            </button>
          </form>
        </SectionCard>
      </div>

      <ZoneDialog open={dialogOpen} onOpenChange={setDialogOpen} onSave={saveZone} zone={editing} />
    </div>
  );
}