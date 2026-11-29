import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Download, Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { PLATFORM_META } from "@/components/social/SocialPostCard";
import { Image } from "@/components/ui/image";
import { generatePostArt, generateSocialCaption } from "@/lib/marketing-fns";
import useStoreConfig from "@/lib/storeConfig";
import { cn } from "@/lib/utils";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const inputClass =
  "h-9 w-full rounded-xl border border-border px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10";

const priceOf = (product) => {
  const promo = Number(product.promo_price || 0);
  return promo > 0 ? promo : Number(product.price || 0);
};

const tomorrowAt = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return `${date.toLocaleDateString("sv-SE")}T19:00`;
};

export default function SocialGenerator() {
  const { config } = useStoreConfig();
  const runCaption = useServerFn(generateSocialCaption);
  const runArt = useServerFn(generatePostArt);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ product_name: "", platform: "instagram_feed", theme: "" });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    base44.entities.Product.list("name", 100)
      .then((rows) => setProducts(asArray(rows)))
      .catch(() => setProducts([]));
  }, []);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const generate = async () => {
    if (!form.product_name) {
      toast.error("Escolha um item do cardápio.");
      return;
    }
    setBusy(true);
    try {
      const product = products.find((item) => item.name === form.product_name);
      const [caption, art] = await Promise.all([
        runCaption({
          data: {
            productName: form.product_name,
            price: product && priceOf(product) > 0 ? priceOf(product) : undefined,
            fullPrice: product && Number(product.price || 0) > priceOf(product) ? Number(product.price) : undefined,
            city: config?.city || undefined,
            platform: form.platform,
            theme: form.theme || undefined,
          },
        }),
        runArt({ data: { productName: form.product_name, theme: form.theme || undefined } }),
      ]);
      setResult({
        caption: caption.caption,
        hashtags: caption.hashtags,
        image_url: art.url || product?.image_url || "",
      });
      toast.success("Post gerado pelo Kleber");
    } catch {
      toast.error("Não foi possível gerar o post agora.");
    } finally {
      setBusy(false);
    }
  };

  const sendToQueue = async () => {
    if (!result) return;
    setSending(true);
    try {
      await base44.entities.SocialPost.create({
        platform: form.platform,
        caption: result.caption,
        hashtags: result.hashtags,
        image_url: result.image_url,
        product_name: form.product_name,
        status: "pendente",
        scheduled_at: tomorrowAt(),
        agent: "Kleber",
      });
      toast.success("Post enviado para a fila de aprovação");
    } catch {
      toast.error("Não foi possível enviar para a fila.");
    } finally {
      setSending(false);
    }
  };

  const platform = PLATFORM_META[form.platform] || PLATFORM_META.instagram_feed;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <SectionCard
        title="Gerador de posts com IA"
        description="Arte e legenda criadas a partir de qualquer item ou promoção do cardápio"
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Item do cardápio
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

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Formato
              </span>
              <select
                value={form.platform}
                onChange={(event) => set("platform", event.target.value)}
                className={`${inputClass} bg-white`}
              >
                {Object.entries(PLATFORM_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Promoção / contexto
              </span>
              <input
                value={form.theme}
                onChange={(event) => set("theme", event.target.value)}
                placeholder="Ex.: combo com batata grátis"
                className={inputClass}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground transition hover:bg-orange-600 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Criando arte e legenda..." : "Gerar post com IA"}
          </button>

          <p className="text-[11px] text-slate-400">
            A arte é gerada no padrão preto e dourado da marca e pode ser baixada ou enviada para a fila.
          </p>
        </div>
      </SectionCard>

      <SectionCard title="Prévia do post" description="Confira antes de publicar">
        {!result ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
            <p className="text-[12.5px] font-semibold text-slate-600">Nenhum post gerado ainda</p>
            <p className="mt-1 text-[11.5px] text-slate-400">Escolha um item e gere a arte com o Kleber.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className={cn("overflow-hidden rounded-2xl bg-slate-900", platform.ratio)}>
              {result.image_url ? (
                <Image src={result.image_url} fittingType="fill" className="h-full w-full" />
              ) : (
                <div className="flex h-full items-center justify-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4AF37]">
                  {form.product_name}
                </div>
              )}
            </div>
            <p className="text-[12px] leading-relaxed text-slate-600">{result.caption}</p>
            {result.hashtags && <p className="text-[11px] font-semibold text-[#8a6d1f]">{result.hashtags}</p>}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={sendToQueue}
                disabled={sending}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#111111] px-3 text-[12px] font-bold text-[#FACC15] hover:bg-[#1c1c1c] disabled:opacity-60"
              >
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Enviar para a fila
              </button>
              {result.image_url && (
                <a
                  href={result.image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border px-3 text-[12px] font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar arte
                </a>
              )}
            </div>
          </div>
        )}
      </SectionCard>
    </div>
  );
}