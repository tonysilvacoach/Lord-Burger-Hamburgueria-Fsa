import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EMPTY = {
  code: "",
  description: "",
  discount_type: "percent",
  value: "",
  min_order: "30",
  max_uses: "100",
  valid_until: "",
};

export default function CouponDialog({ open, onOpenChange, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(EMPTY);
  }, [open]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.code.trim()) return;
    setSaving(true);
    await onSave({
      code: form.code.trim().toUpperCase().replace(/\s+/g, ""),
      description: form.description,
      discount_type: form.discount_type,
      value: form.discount_type === "free_delivery" ? 0 : Number(String(form.value).replace(",", ".")),
      min_order: Number(String(form.min_order).replace(",", ".")) || 0,
      max_uses: Number(form.max_uses) || 0,
      uses: 0,
      active: true,
      valid_until: form.valid_until || undefined,
    });
    setSaving(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo cupom</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="coupon-code">Código</Label>
              <Input
                id="coupon-code"
                value={form.code}
                onChange={set("code")}
                placeholder="SMASH10"
                className="font-mono uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de desconto</Label>
              <Select
                value={form.discount_type}
                onValueChange={(value) => setForm((prev) => ({ ...prev, discount_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Percentual</SelectItem>
                  <SelectItem value="fixed">Valor fixo</SelectItem>
                  <SelectItem value="free_delivery">Frete grátis</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="coupon-description">Descrição</Label>
            <Input
              id="coupon-description"
              value={form.description}
              onChange={set("description")}
              placeholder="10% no primeiro pedido"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {form.discount_type !== "free_delivery" && (
              <div className="space-y-1.5">
                <Label htmlFor="coupon-value">
                  {form.discount_type === "percent" ? "Desconto (%)" : "Desconto (R$)"}
                </Label>
                <Input id="coupon-value" value={form.value} onChange={set("value")} placeholder="10" inputMode="decimal" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="coupon-min">Pedido mínimo (R$)</Label>
              <Input id="coupon-min" value={form.min_order} onChange={set("min_order")} inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="coupon-uses">Limite de usos</Label>
              <Input id="coupon-uses" value={form.max_uses} onChange={set("max_uses")} inputMode="numeric" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="coupon-valid">Válido até</Label>
            <Input id="coupon-valid" type="date" value={form.valid_until} onChange={set("valid_until")} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || !form.code.trim()}>
              {saving ? "Criando..." : "Criar cupom"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}