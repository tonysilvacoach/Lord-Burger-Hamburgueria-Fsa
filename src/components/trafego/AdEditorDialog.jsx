import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { slugify } from "@/lib/tracking";

const EMPTY = {
  name: "",
  platform: "meta",
  budget: "20",
  headline: "",
  primary_text: "",
  cta: "Pedir agora",
  media_url: "",
  destination: "cardapio",
  utm_campaign: "",
  geo_radius: "5",
  product_name: "",
};

const inputClass =
  "h-9 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

export default function AdEditorDialog({ open, onOpenChange, campaign, city, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      campaign
        ? {
            name: campaign.name || "",
            platform: campaign.platform || "meta",
            budget: String(campaign.budget ?? 20),
            headline: campaign.headline || "",
            primary_text: campaign.primary_text || "",
            cta: campaign.cta || "Pedir agora",
            media_url: campaign.media_url || "",
            destination: campaign.destination || "cardapio",
            utm_campaign: campaign.utm_campaign || "",
            geo_radius: String(campaign.geo_radius ?? 5),
            product_name: campaign.product_name || "",
          }
        : EMPTY,
    );
  }, [open, campaign]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        kind: "trafego",
        name: form.name.trim(),
        platform: form.platform,
        budget: Number(form.budget) || 0,
        headline: form.headline,
        primary_text: form.primary_text,
        cta: form.cta,
        media_url: form.media_url,
        destination: form.destination,
        utm_source: form.platform,
        utm_medium: "cpc",
        utm_campaign: form.utm_campaign || slugify(form.name),
        geo_radius: Number(form.geo_radius) || 5,
        geo_city: city || "",
        product_name: form.product_name,
      };
      if (campaign?.id) await base44.entities.Campaign.update(campaign.id, payload);
      else await base44.entities.Campaign.create({ ...payload, status: "rascunho" });
      toast.success(campaign?.id ? "Anúncio atualizado" : "Anúncio criado");
      onOpenChange(false);
      onSaved?.();
    } catch {
      toast.error("Não foi possível salvar o anúncio.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-[560px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-[16px] font-bold text-slate-900">
            {campaign?.id ? "Editar anúncio" : "Novo anúncio"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nome do anúncio">
              <input value={form.name} onChange={(event) => set("name", event.target.value)} className={inputClass} />
            </Field>
            <Field label="Plataforma">
              <select
                value={form.platform}
                onChange={(event) => set("platform", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                <option value="meta">Meta Ads</option>
                <option value="google">Google Meu Negócio</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Verba diária (R$)">
              <input
                type="number"
                min="0"
                value={form.budget}
                onChange={(event) => set("budget", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Raio (km)">
              <input
                type="number"
                min="1"
                value={form.geo_radius}
                onChange={(event) => set("geo_radius", event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Destino do clique">
              <select
                value={form.destination}
                onChange={(event) => set("destination", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                <option value="cardapio">Cardápio</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </Field>
          </div>

          <Field label="Produto destacado">
            <input
              value={form.product_name}
              onChange={(event) => set("product_name", event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Título">
            <input value={form.headline} onChange={(event) => set("headline", event.target.value)} className={inputClass} />
          </Field>
          <Field label="Texto principal">
            <textarea
              rows={3}
              value={form.primary_text}
              onChange={(event) => set("primary_text", event.target.value)}
              className="w-full rounded-xl border border-border px-3 py-2 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Chamada para ação">
              <input value={form.cta} onChange={(event) => set("cta", event.target.value)} className={inputClass} />
            </Field>
            <Field label="Campanha (UTM)">
              <input
                value={form.utm_campaign}
                onChange={(event) => set("utm_campaign", event.target.value)}
                placeholder="gerado a partir do nome"
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Foto ou vídeo (URL)">
            <input
              value={form.media_url}
              onChange={(event) => set("media_url", event.target.value)}
              className={inputClass}
            />
          </Field>

          <DialogFooter className="gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !form.name.trim()}
              className="h-9 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground hover:bg-orange-600 disabled:opacity-60"
            >
              {saving ? "Salvando..." : "Salvar anúncio"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">{label}</span>
      {children}
    </label>
  );
}