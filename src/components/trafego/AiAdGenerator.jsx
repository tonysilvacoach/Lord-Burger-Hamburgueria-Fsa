import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarClock, Loader2, Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import AdPreviewGrid from "@/components/trafego/AdPreview";
import { Switch } from "@/components/ui/switch";
import useStoreConfig from "@/lib/storeConfig";
import { generateAdVariants } from "@/lib/marketing-fns";
import { slugify } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const priceOf = (product) => {
  const promo = Number(product.promo_price || 0);
  return promo > 0 ? promo : Number(product.price || 0);
};

const nextMonday = () => {
  const now = new Date();
  const diff = (8 - now.getDay()) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  return next.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" });
};

export default function AiAdGenerator() {
  const { config, save } = useStoreConfig();
  const runVariants = useServerFn(generateAdVariants);
  const [products, setProducts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [variants, setVariants] = useState([]);
  const [active, setActive] = useState(0);
  const autoDone = useRef(false);

  useEffect(() => {
    base44.entities.Product.list("name", 100)
      .then((rows) => {
        setProducts(
          asArray(rows).filter(
            (product) =>
              product.available !== false && product.status !== "pausado" && product.status !== "esgotado",
          ),
        );
      })
      .catch(() => setProducts([]));
  }, []);

  const featured = useMemo(
    () =>
      [...products]
        .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
        .slice(0, 6),
    [products],
  );

  const generate = async ({ automatic = false } = {}) => {
    if (!featured.length) {
      toast.error("Cadastre produtos ativos no cardápio primeiro.");
      return;
    }
    setBusy(true);
    try {
      const result = await runVariants({
        data: {
          products: featured.map((product) => ({
            name: product.name,
            price: Number(product.price || 0),
            promo_price: Number(product.promo_price || 0) || undefined,
            description: product.description || "",
          })),
          city: config?.city || "",
          radius: Number(config?.geo_radius) || 5,
          destination: config?.click_destination === "whatsapp" ? "whatsapp" : "cardapio",
        },
      });
      const list = result?.variants || [];
      if (!list.length) throw new Error("sem variações");

      const created = [];
      for (let index = 0; index < list.length; index += 1) {
        const variant = list[index];
        const letter = String.fromCharCode(65 + index);
        const product =
          featured.find((item) => item.name === variant.product) || featured[index] || featured[0];
        const campaign = await base44.entities.Campaign.create({
          kind: "trafego",
          name: `Teste ${letter} · ${variant.product || product?.name || "Anúncio"}`,
          status: "rascunho",
          platform: index === 2 ? "google" : "meta",
          headline: variant.headline || "",
          primary_text: variant.primary_text || "",
          cta: variant.cta || "Pedir agora",
          media_url: product?.image_url || "",
          product_name: variant.product || product?.name || "",
          budget: 20,
          destination: config?.click_destination === "whatsapp" ? "whatsapp" : "cardapio",
          utm_source: index === 2 ? "google" : "meta",
          utm_medium: "cpc",
          utm_campaign: slugify(`teste-${variant.product || "anuncio"}-${letter}`),
          geo_radius: Number(config?.geo_radius) || 5,
          geo_city: config?.city || "",
        });
        created.push({
          ...variant,
          campaign_id: campaign.id,
          media_url: product?.image_url || "",
        });
      }

      setVariants(created);
      setActive(0);
      await save({ ads_last_generated_at: new Date().toISOString() });
      toast.success(automatic ? "Anderson gerou as 3 variações da semana" : "3 variações criadas como rascunho");
    } catch {
      toast.error("Não foi possível gerar os anúncios agora.");
    } finally {
      setBusy(false);
    }
  };

  // Rotina semanal: ao abrir o módulo, se já passaram 7 dias, o Anderson gera as
  // 3 variações de teste sozinho (uma única vez por semana).
  useEffect(() => {
    if (autoDone.current || !config || !featured.length || busy) return;
    if (config.ads_auto_weekly === false) return;
    const last = config.ads_last_generated_at ? new Date(config.ads_last_generated_at).getTime() : 0;
    if (Number.isFinite(last) && last > 0 && Date.now() - last < 7 * 86400000) return;
    autoDone.current = true;
    generate({ automatic: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, featured, busy]);

  const activate = async (variant) => {
    await base44.entities.Campaign.update(variant.campaign_id, { status: "ativo" });
    toast.success("Variação ativada");
  };

  const current = variants[active];

  return (
    <div className="space-y-4">
      <SectionCard
        title="Geração automática semanal"
        description="O Anderson monta 3 variações de teste com fotos, preços e promoções do cardápio"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-[10.5px] font-bold text-slate-500">
            <CalendarClock className="h-3 w-3" />
            {nextMonday()}
          </span>
        }
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
            <div className="pr-3">
              <p className="text-[12.5px] font-semibold text-slate-800">Gerar automaticamente toda semana</p>
              <p className="text-[11px] text-slate-400">
                Roda sozinho a cada 7 dias ao abrir o módulo · {featured.length} produtos ativos como base
              </p>
            </div>
            <Switch
              checked={config?.ads_auto_weekly !== false}
              onCheckedChange={(value) => save({ ads_auto_weekly: value })}
            />
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Gerando variações..." : "Gerar 3 variações agora"}
          </button>
        </div>
      </SectionCard>

      {variants.length > 0 && (
        <SectionCard title="Variações geradas" description="Prévia real em cada canal antes de ativar">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {variants.map((variant, index) => (
                <button
                  key={variant.campaign_id}
                  type="button"
                  onClick={() => setActive(index)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                    index === active
                      ? "bg-[#111111] text-[#FACC15]"
                      : "bg-white text-[#111111] ring-1 ring-inset ring-[#D4AF37]/40 hover:bg-[#D4AF37]/10",
                  )}
                >
                  Variação {String.fromCharCode(65 + index)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => activate(current)}
                className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11.5px] font-bold text-white hover:bg-emerald-700"
              >
                <Play className="h-3 w-3" />
                Ativar esta variação
              </button>
            </div>

            {current && (
              <>
                <p className="text-[12px] text-slate-500">
                  <span className="font-semibold text-slate-700">{current.headline}</span> ·{" "}
                  {current.product}
                </p>
                <AdPreviewGrid
                  ad={{
                    headline: current.headline,
                    primary_text: current.primary_text,
                    cta: current.cta,
                    google_post: current.google_post,
                    media_url: current.media_url,
                    product_name: current.product,
                  }}
                  brand={config?.brand_name || config?.store_name || "Lord Burger"}
                  city={config?.city || ""}
                />
              </>
            )}
          </div>
        </SectionCard>
      )}
    </div>
  );
}