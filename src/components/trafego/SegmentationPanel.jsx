import { useEffect, useState } from "react";
import { Copy, MapPin, MessageCircle, Navigation, Store } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import useStoreConfig from "@/lib/storeConfig";
import { whatsappLink } from "@/lib/format";
import { slugify } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const inputClass =
  "h-9 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

export default function SegmentationPanel() {
  const { config, save } = useStoreConfig();
  const [zones, setZones] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config && !form) {
      setForm({
        geo_radius: String(config.geo_radius ?? 5),
        click_destination: config.click_destination || "cardapio",
      });
    }
  }, [config, form]);

  useEffect(() => {
    base44.entities.DeliveryZone.list("name", 50)
      .then((rows) => setZones(asArray(rows).filter((zone) => zone.active !== false)))
      .catch(() => setZones([]));
  }, []);

  if (!config || !form) return null;

  const base = typeof window === "undefined" ? "" : window.location.origin;
  const slug = slugify(`anuncio-local-${config.city || "loja"}`);
  const menuLink = `${base}/cardapio-digital?utm_source=meta&utm_medium=cpc&utm_campaign=${encodeURIComponent(slug)}`;
  const whatsapp = config.whatsapp
    ? `${whatsappLink(config.whatsapp)}?text=${encodeURIComponent("Oi! Vim pelo anúncio e quero fazer um pedido.")}`
    : "";

  const copy = async (value, label) => {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copiado`);
  };

  const submit = async () => {
    setSaving(true);
    try {
      await save({ geo_radius: Number(form.geo_radius) || 5, click_destination: form.click_destination });
      toast.success("Segmentação salva");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <SectionCard
        title="Geolocalização"
        description="O anúncio usa o mesmo raio de entrega cadastrado em Administrar loja · Entrega"
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[12px] text-slate-600">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
            {[config.address, config.city].filter(Boolean).join(" · ") || "Endereço da loja não cadastrado"}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Raio do anúncio (km)
              </span>
              <input
                type="number"
                min="1"
                max="60"
                value={form.geo_radius}
                onChange={(event) => setForm((prev) => ({ ...prev, geo_radius: event.target.value }))}
                className={inputClass}
              />
            </label>
            <div className="rounded-xl border border-border px-3 py-2">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">Zonas de entrega</p>
              <p className="mt-0.5 text-[12px] text-slate-600">
                {zones.length ? `${zones.length} zonas ativas` : "Nenhuma zona cadastrada"}
              </p>
            </div>
          </div>

          {zones.length > 0 && (
            <div className="divide-y divide-slate-100 rounded-xl border border-border">
              {zones.slice(0, 6).map((zone) => (
                <div key={zone.id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-slate-700">{zone.name}</p>
                    <p className="truncate text-[11px] text-slate-400">{zone.neighborhoods || "—"}</p>
                  </div>
                  <span className="shrink-0 text-[11.5px] text-slate-500">
                    {zone.eta_min || zone.eta_max ? `${zone.eta_min || 0}-${zone.eta_max || 0} min` : "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Destino do clique" description="Para onde o cliente vai ao tocar no anúncio">
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              {
                value: "cardapio",
                label: "Cardápio digital",
                hint: "com parâmetros UTM automáticos",
                icon: Store,
              },
              {
                value: "whatsapp",
                label: "WhatsApp da loja",
                hint: "atendimento automático da Vick",
                icon: MessageCircle,
              },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, click_destination: option.value }))}
                className={cn(
                  "flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left transition",
                  form.click_destination === option.value
                    ? "border-[#D4AF37] bg-[#111111] text-white"
                    : "border-border bg-white text-slate-700 hover:bg-slate-50",
                )}
              >
                <option.icon
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    form.click_destination === option.value ? "text-[#FACC15]" : "text-slate-400",
                  )}
                />
                <span>
                  <span className="block text-[12.5px] font-bold">{option.label}</span>
                  <span
                    className={cn(
                      "block text-[11px]",
                      form.click_destination === option.value ? "text-white/60" : "text-slate-400",
                    )}
                  >
                    {option.hint}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">Link do cardápio</p>
              <p className="break-all text-[11.5px] text-slate-600">{menuLink}</p>
            </div>
            {whatsapp && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">Link do WhatsApp</p>
                <p className="break-all text-[11.5px] text-slate-600">{whatsapp}</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copy(menuLink, "Link do cardápio")}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar cardápio
              </button>
              {whatsapp && (
                <button
                  type="button"
                  onClick={() => copy(whatsapp, "Link do WhatsApp")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copiar WhatsApp
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12px] font-bold text-primary-foreground hover:bg-orange-600 disabled:opacity-60"
          >
            <Navigation className="h-3.5 w-3.5" />
            {saving ? "Salvando..." : "Salvar segmentação"}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}