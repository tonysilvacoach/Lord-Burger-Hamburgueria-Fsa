import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardCopy, Loader2, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import AdPreviewGrid from "@/components/trafego/AdPreview";
import useStoreConfig from "@/lib/storeConfig";
import { generateAdCopy } from "@/lib/marketing-fns";
import { slugify } from "@/lib/tracking";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const inputClass =
  "h-9 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

const EMPTY = {
  product_name: "",
  theme: "",
  media_url: "",
  headline: "",
  primary_text: "",
  cta: "Pedir agora",
  google_post: "",
  hashtags: "",
};

export default function ManualAdBuilder() {
  const { config } = useStoreConfig();
  const runCopy = useServerFn(generateAdCopy);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    base44.entities.Product.list("name", 100)
      .then((rows) => setProducts(asArray(rows)))
      .catch(() => setProducts([]));
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("media_url", file_url);
      toast.success("Arquivo enviado");
    } catch {
      toast.error("Não foi possível enviar o arquivo.");
    } finally {
      setUploading(false);
    }
  };

  const generate = async () => {
    if (!form.product_name) {
      toast.error("Escolha o produto do anúncio.");
      return;
    }
    setBusy(true);
    try {
      const product = products.find((item) => item.name === form.product_name);
      const promo = Number(product?.promo_price || 0);
      const price = promo > 0 ? promo : Number(product?.price || 0);
      const copy = await runCopy({
        data: {
          productName: form.product_name,
          price: price > 0 ? price : undefined,
          theme: form.theme || undefined,
        },
      });
      setForm((prev) => ({ ...prev, ...copy }));
      toast.success("Copy gerada pelo Anderson");
    } catch {
      toast.error("Não foi possível gerar a copy agora.");
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    if (!form.headline.trim()) {
      toast.error("Gere a copy antes de publicar.");
      return;
    }
    setPublishing(true);
    try {
      await base44.entities.Campaign.create({
        kind: "trafego",
        name: form.headline.slice(0, 60),
        status: "ativo",
        platform: "meta",
        headline: form.headline,
        primary_text: form.primary_text,
        cta: form.cta,
        media_url: form.media_url,
        product_name: form.product_name,
        budget: 20,
        destination: config?.click_destination === "whatsapp" ? "whatsapp" : "cardapio",
        utm_source: "meta",
        utm_medium: "cpc",
        utm_campaign: slugify(form.headline),
        geo_radius: Number(config?.geo_radius) || 5,
        geo_city: config?.city || "",
      });
      toast.success("Anúncio publicado e ativo");
    } catch {
      toast.error("Não foi possível publicar o anúncio.");
    } finally {
      setPublishing(false);
    }
  };

  const copyText = async () => {
    const text = [form.headline, form.primary_text, form.cta, form.hashtags, form.google_post ? `Google: ${form.google_post}` : ""]
      .filter(Boolean)
      .join("\n\n");
    await navigator.clipboard.writeText(text);
    toast.success("Texto copiado");
  };

  return (
    <SectionCard
      title="Upload manual + copy com IA"
      description="Suba sua foto ou vídeo e o Anderson escreve o anúncio para Facebook, Instagram e Google"
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Produto do cardápio
            </span>
            <select
              value={form.product_name}
              onChange={(event) => set("product_name", event.target.value)}
              className={`${inputClass} bg-white`}
            >
              <option value="">Selecione um produto</option>
              {products.map((product) => (
                <option key={product.id} value={product.name}>
                  {product.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Contexto para a IA (opcional)
            </span>
            <input
              value={form.theme}
              onChange={(event) => set("theme", event.target.value)}
              placeholder="Ex.: combo de quarta com batata grátis"
              className={inputClass}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-white px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? "Enviando..." : "Enviar foto ou vídeo"}
            <input type="file" accept="image/*,video/*" onChange={upload} className="hidden" />
          </label>
          {form.media_url && <span className="text-[11px] text-emerald-600">Arquivo anexado</span>}
          <button
            type="button"
            onClick={generate}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {busy ? "Escrevendo..." : "Gerar copy com IA"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Título
            </span>
            <input value={form.headline} onChange={(event) => set("headline", event.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Chamada para ação
            </span>
            <input value={form.cta} onChange={(event) => set("cta", event.target.value)} className={inputClass} />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
            Texto principal
          </span>
          <textarea
            rows={3}
            value={form.primary_text}
            onChange={(event) => set("primary_text", event.target.value)}
            className="w-full rounded-xl border border-border px-3 py-2 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
          />
        </label>

        {form.google_post && (
          <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-[11.5px] text-slate-600">
            <span className="font-bold text-slate-700">Google Meu Negócio: </span>
            {form.google_post}
          </p>
        )}

        <AdPreviewGrid
          ad={form}
          brand={config?.brand_name || config?.store_name || "Lord Burger"}
          city={config?.city || ""}
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={publish}
            disabled={publishing || !form.headline.trim()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111111] px-3 text-[12px] font-bold text-[#FACC15] hover:bg-[#1c1c1c] disabled:opacity-60"
          >
            {publishing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Publicar anúncio
          </button>
          <button
            type="button"
            onClick={copyText}
            disabled={!form.headline.trim()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
          >
            <ClipboardCopy className="h-3.5 w-3.5" />
            Copiar texto
          </button>
        </div>
      </div>
    </SectionCard>
  );
}