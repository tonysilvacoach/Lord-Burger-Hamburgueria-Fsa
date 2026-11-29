import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const EMPTY = { name: "", neighborhoods: "", fee: "", eta_min: "30", eta_max: "45", min_order: "0" };

const toInput = (value) => (value === undefined || value === null ? "" : String(value).replace(".", ","));

export default function ZoneDialog({ open, onOpenChange, onSave, zone }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      zone
        ? {
            name: zone.name || "",
            neighborhoods: zone.neighborhoods || "",
            fee: toInput(zone.fee),
            eta_min: String(zone.eta_min ?? 30),
            eta_max: String(zone.eta_max ?? 45),
            min_order: toInput(zone.min_order ?? 0),
          }
        : EMPTY,
    );
  }, [open, zone]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.fee) return;
    setSaving(true);
    await onSave(
      {
        name: form.name.trim(),
        neighborhoods: form.neighborhoods,
        fee: Number(String(form.fee).replace(",", ".")),
        eta_min: Number(form.eta_min) || 30,
        eta_max: Number(form.eta_max) || 45,
        min_order: Number(String(form.min_order).replace(",", ".")) || 0,
        active: zone ? zone.active !== false : true,
      },
      zone,
    );
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{zone ? "Editar zona de entrega" : "Nova zona de entrega"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="zone-name">Nome da zona</Label>
            <Input id="zone-name" value={form.name} onChange={set("name")} placeholder="Centro e região" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="zone-neighborhoods">Bairros atendidos</Label>
            <Input
              id="zone-neighborhoods"
              value={form.neighborhoods}
              onChange={set("neighborhoods")}
              placeholder="Centro, Formosinha, Jardim América"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="zone-fee">Taxa (R$)</Label>
              <Input id="zone-fee" value={form.fee} onChange={set("fee")} placeholder="9,90" inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zone-eta-min">Mín. (min)</Label>
              <Input id="zone-eta-min" value={form.eta_min} onChange={set("eta_min")} inputMode="numeric" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="zone-eta-max">Máx. (min)</Label>
              <Input id="zone-eta-max" value={form.eta_max} onChange={set("eta_max")} inputMode="numeric" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="zone-min">Pedido mínimo (R$)</Label>
            <Input id="zone-min" value={form.min_order} onChange={set("min_order")} inputMode="decimal" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || !form.name.trim() || !form.fee}>
              {saving ? "Salvando..." : "Salvar zona"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}