import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ProductBasicTab from "@/components/menu/ProductBasicTab";
import OptionGroupsTab from "@/components/menu/OptionGroupsTab";
import AvailabilityTab from "@/components/menu/AvailabilityTab";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  promo_price: "",
  pdv_code: "",
  category: "",
  image_url: "",
  badge: "",
  status: "ativo",
  fractionable: false,
  fraction_rule: "maior_valor",
  option_groups: [],
  days: ["seg", "ter", "qua", "qui", "sex", "sab", "dom"],
  available_from: "18:00",
  available_to: "23:30",
};

const toNumber = (value) => {
  const parsed = Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};

const hydrate = (product) => ({
  ...EMPTY,
  ...product,
  description: product.description || "",
  price: product.price != null ? String(product.price) : "",
  promo_price: product.promo_price ? String(product.promo_price) : "",
  pdv_code: product.pdv_code || "",
  category: product.category || "",
  status: product.status || (product.available ? "ativo" : "pausado"),
  days: product.days?.length ? product.days : EMPTY.days,
  available_from: product.available_from || "",
  available_to: product.available_to || "",
  option_groups: (product.option_groups || []).map((group) => ({
    ...group,
    min: group.min ?? 0,
    max: group.max ?? 1,
    items: (group.items || []).map((item) => ({ ...item, price: item.price ? String(item.price) : "" })),
  })),
});

export default function ProductDrawer({ open, onOpenChange, product, categories, defaultCategory, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [tab, setTab] = useState("basico");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab("basico");
    setForm(product ? hydrate(product) : { ...EMPTY, category: defaultCategory || categories[0] || "" });
  }, [open, product]);

  const change = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const price = toNumber(form.price);
  const promo = toNumber(form.promo_price);
  const canSave = Boolean(form.name.trim()) && price > 0 && Boolean(form.category);

  const submit = async () => {
    if (promo > 0 && promo >= price) {
      setTab("basico");
      toast.error("O preço promocional deve ser menor que o preço base.");
      return;
    }

    setSaving(true);
    await onSave({
      name: form.name.trim(),
      description: form.description,
      price,
      promo_price: promo > 0 ? promo : 0,
      pdv_code: form.pdv_code.trim(),
      category: form.category,
      image_url: form.image_url,
      badge: form.badge || "",
      status: form.status,
      available: form.status === "ativo",
      fractionable: Boolean(form.fractionable),
      fraction_rule: form.fraction_rule,
      option_groups: form.option_groups.map((group) => ({
        name: group.name.trim(),
        type: group.type,
        min: toNumber(group.min),
        max: toNumber(group.max),
        required: Boolean(group.required),
        items: group.items
          .filter((item) => item.name.trim())
          .map((item) => ({ name: item.name.trim(), price: toNumber(item.price), active: item.active !== false })),
      })),
      days: form.days,
      available_from: form.available_from,
      available_to: form.available_to,
    });
    setSaving(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-[860px]">
        <Tabs value={tab} onValueChange={setTab} className="flex min-h-0 flex-1 flex-col">
          <div className="border-b border-border px-6 pb-3 pt-5">
            <div className="pr-10">
              <SheetTitle className="font-heading text-[16px] font-bold text-slate-900">
                {product ? "Editar produto" : "Novo produto"}
              </SheetTitle>
              <p className="mt-0.5 text-[11.5px] text-slate-400">
                Dados básicos, complementos e disponibilidade do item.
              </p>
            </div>
            <TabsList className="mt-3 h-9 bg-slate-100">
              <TabsTrigger value="basico" className="text-[12px]">Dados Básicos</TabsTrigger>
              <TabsTrigger value="complementos" className="text-[12px]">
                Complementos{form.option_groups.length ? ` (${form.option_groups.length})` : ""}
              </TabsTrigger>
              <TabsTrigger value="disponibilidade" className="text-[12px]">Disponibilidade</TabsTrigger>
            </TabsList>
          </div>

          <div className="thin-scrollbar min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <TabsContent value="basico" className="mt-0">
              <ProductBasicTab form={form} onChange={change} categories={categories} />
            </TabsContent>
            <TabsContent value="complementos" className="mt-0">
              <OptionGroupsTab groups={form.option_groups} onChange={(groups) => change("option_groups", groups)} />
            </TabsContent>
            <TabsContent value="disponibilidade" className="mt-0">
              <AvailabilityTab form={form} onChange={change} />
            </TabsContent>
          </div>

          <footer className="flex items-center justify-between gap-2 border-t border-border px-6 py-3.5">
            <p className="text-[11px] text-slate-400">
              {canSave ? "Tudo pronto para salvar." : "Preencha nome, preço base e categoria."}
            </p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="button" onClick={submit} disabled={saving || !canSave}>
                {saving ? "Salvando..." : "Salvar produto"}
              </Button>
            </div>
          </footer>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}