import { useEffect, useState } from "react";
import { CheckCircle2, Globe, Loader2, Radio, Save, Search, Wallet } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { Switch } from "@/components/ui/switch";
import useStoreConfig from "@/lib/storeConfig";
import { cn } from "@/lib/utils";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const inputClass =
  "h-9 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

const META_FIELDS = [
  { key: "meta_business_id", label: "ID do Business Manager" },
  { key: "meta_page_id", label: "Página do Facebook" },
  { key: "meta_instagram_id", label: "Conta comercial do Instagram" },
  { key: "meta_ad_account_id", label: "Conta de anúncios" },
];

const EVENTS = [
  { type: "view_content", label: "ViewContent" },
  { type: "add_to_cart", label: "AddToCart" },
  { type: "initiate_checkout", label: "InitiateCheckout" },
  { type: "purchase", label: "Purchase" },
];

const DAYS = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

export default function ConnectionsPanel() {
  const { config, save } = useStoreConfig();
  const [form, setForm] = useState(null);
  const [events, setEvents] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config && !form) {
      setForm({
        meta_business_id: config.meta_business_id || "",
        meta_page_id: config.meta_page_id || "",
        meta_instagram_id: config.meta_instagram_id || "",
        meta_ad_account_id: config.meta_ad_account_id || "",
        meta_pixel_id: config.meta_pixel_id || "",
        meta_capi_token: config.meta_capi_token || "",
        gtm_id: config.gtm_id || "",
        ga4_id: config.ga4_id || "",
        google_business_id: config.google_business_id || "",
        google_business_connected: Boolean(config.google_business_connected),
        auto_reinvest: config.auto_reinvest !== false,
        reinvest_day: config.reinvest_day || "quarta",
        extra_boost: String(config.extra_boost ?? 0),
      });
    }
  }, [config, form]);

  useEffect(() => {
    base44.entities.AdEvent.list("-created_date", 500)
      .then((rows) => setEvents(asArray(rows)))
      .catch(() => setEvents([]));
  }, []);

  if (!config || !form) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const countOf = (type) => {
    const from = Date.now() - 30 * 86400000;
    return events.filter((event) => event.type === type && new Date(event.created_date).getTime() >= from).length;
  };

  const submit = async () => {
    setSaving(true);
    try {
      await save({ ...form, extra_boost: Number(form.extra_boost) || 0 });
      toast.success("Conexões salvas");
    } finally {
      setSaving(false);
    }
  };

  const metaConnected = Boolean(form.meta_ad_account_id || form.meta_pixel_id);
  const googleConnected = Boolean(form.google_business_connected && form.google_business_id);
  const base = typeof window === "undefined" ? "" : window.location.origin;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[620px] text-[12px] text-slate-400">
          Conecte as contas de anúncio e os pixels para o cardápio enviar os eventos de conversão com o valor real de cada
          pedido.
        </p>
        <button
          type="button"
          onClick={submit}
          disabled={saving}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12px] font-bold text-primary-foreground hover:bg-orange-600 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Salvar conexões
        </button>
      </div>

      <SectionCard
        title="Meta Business Manager"
        description="Facebook, Instagram e conta de anúncios"
        action={
          <StatusPill connected={metaConnected} />
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {META_FIELDS.map((field) => (
            <label key={field.key} className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                {field.label}
              </span>
              <input
                value={form[field.key]}
                onChange={(event) => set(field.key, event.target.value)}
                placeholder="Opcional"
                className={inputClass}
              />
            </label>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Google Meu Negócio"
        description="Perfil local sincronizado com horário, endereço e link do cardápio"
        action={<StatusPill connected={googleConnected} />}
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                ID do perfil no Google
              </span>
              <input
                value={form.google_business_id}
                onChange={(event) => set("google_business_id", event.target.value)}
                placeholder="Ex.: 1234-5678-9012"
                className={inputClass}
              />
            </label>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
              <div className="pr-2">
                <p className="text-[12px] font-semibold text-slate-800">Manter perfil sincronizado</p>
                <p className="text-[11px] text-slate-400">Publica ofertas e novidades locais</p>
              </div>
              <Switch
                checked={form.google_business_connected}
                onCheckedChange={(value) => set("google_business_connected", value)}
              />
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-[11.5px] text-slate-600">
            <p className="flex items-center gap-1.5">
              <Search className="h-3 w-3 text-[#D4AF37]" />
              <span className="font-semibold text-slate-700">Dados sincronizados:</span>{" "}
              {[config.address, config.city].filter(Boolean).join(" · ") || "endereço não cadastrado"} ·{" "}
              {config.open_from || "--:--"} às {config.open_to || "--:--"} ·{" "}
              <span className="break-all">{`${base}/cardapio-digital`}</span>
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Pixels e Analytics" description="Eventos disparados automaticamente pelo cardápio digital">
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Meta Pixel ID
              </span>
              <input
                value={form.meta_pixel_id}
                onChange={(event) => set("meta_pixel_id", event.target.value)}
                placeholder="Ex.: 1234567890"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Token da API de Conversões (CAPI)
              </span>
              <input
                type="password"
                value={form.meta_capi_token}
                onChange={(event) => set("meta_capi_token", event.target.value)}
                placeholder="Token de acesso"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Google Tag Manager (GTM)
              </span>
              <input
                value={form.gtm_id}
                onChange={(event) => set("gtm_id", event.target.value)}
                placeholder="GTM-XXXXXXX"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Google Analytics 4 (GA4)
              </span>
              <input
                value={form.ga4_id}
                onChange={(event) => set("ga4_id", event.target.value)}
                placeholder="G-XXXXXXXXXX"
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {EVENTS.map((event) => (
              <div
                key={event.type}
                className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"
              >
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">
                  <Radio className="h-3 w-3 text-emerald-500" />
                  {event.label}
                </span>
                <span className="text-[11.5px] text-slate-500">{countOf(event.type)} em 30 dias</span>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Verba e reinvestimento" description="Ajuste automático do investimento e impulsos em dias de pico">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
            <div className="pr-3">
              <p className="text-[12.5px] font-semibold text-slate-800">Reinvestir automaticamente</p>
              <p className="text-[11px] text-slate-400">A verba é recalculada a partir do retorno dos anúncios</p>
            </div>
            <Switch checked={form.auto_reinvest} onCheckedChange={(value) => set("auto_reinvest", value)} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Dia do ajuste semanal
              </span>
              <select
                value={form.reinvest_day}
                onChange={(event) => set("reinvest_day", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                {DAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Impulsionamento extra em dias de pico (R$)
              </span>
              <input
                type="number"
                min="0"
                value={form.extra_boost}
                onChange={(event) => set("extra_boost", event.target.value)}
                className={inputClass}
              />
            </label>
          </div>

          <p className="flex items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-[11.5px] text-slate-500">
            <Wallet className="h-3.5 w-3.5 text-[#D4AF37]" />
            Ajuste toda {form.reinvest_day}
            {Number(form.extra_boost) > 0 ? ` · +R$ ${Number(form.extra_boost).toFixed(2)} nos dias de pico` : ""}
          </p>
        </div>
      </SectionCard>
    </div>
  );
}

function StatusPill({ connected }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-bold",
        connected ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500",
      )}
    >
      {connected ? <CheckCircle2 className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
      {connected ? "Conectado" : "Não conectado"}
    </span>
  );
}