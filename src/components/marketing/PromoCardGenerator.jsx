import { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import { Image } from "@/components/ui/image";
import { brl } from "@/lib/format";
import useStoreConfig from "@/lib/storeConfig";
import { cn } from "@/lib/utils";

const FORMATS = {
  quadrado: { label: "Quadrado 1:1", ratio: "aspect-square", width: 480 },
  story: { label: "Story 9:16", ratio: "aspect-[9/16]", width: 480 },
  google: { label: "Google 4:3", ratio: "aspect-[4/3]", width: 480 },
};

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const priceOf = (product) => {
  const promo = Number(product.promo_price || 0);
  return promo > 0 ? promo : Number(product.price || 0);
};

const slugify = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "card";

export default function PromoCardGenerator() {
  const { config } = useStoreConfig();
  const cardRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [format, setFormat] = useState("quadrado");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.entities.Product.list("name", 100)
      .then((rows) =>
        setProducts(
          asArray(rows).filter(
            (product) =>
              product.available !== false && product.status !== "pausado" && product.status !== "esgotado",
          ),
        ),
      )
      .catch(() => setProducts([]));
  }, []);

  const product = useMemo(
    () => products.find((item) => item.id === productId) || products[0] || null,
    [products, productId],
  );

  const brand = config?.brand_name || config?.store_name || "Lord Burger";
  const city = config?.city || "Formosa";
  const price = product ? priceOf(product) : 0;
  const fullPrice = product ? Number(product.price || 0) : 0;
  const onPromo = !!product && Number(product.promo_price || 0) > 0 && fullPrice > price;
  const current = FORMATS[format];

  const download = async () => {
    if (!cardRef.current || !product) return;
    setSaving(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#09090B",
        scale: 2.25,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `${slugify(brand)}-${slugify(product.name)}-${format}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      toast.success("Card baixado em PNG");
    } catch {
      toast.error("Não foi possível gerar a imagem do card.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard
      title="Card promocional da marca"
      description="Foto do produto, preço e logo do Lord Burger prontos para anúncios, posts e Google Meu Negócio"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Item do cardápio
            </span>
            <select
              value={product?.id || ""}
              onChange={(event) => setProductId(event.target.value)}
              className="h-9 w-full rounded-xl border border-border bg-white px-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
            >
              {products.length === 0 && <option value="">Nenhum produto ativo</option>}
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="mb-1 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Formato
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(FORMATS).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormat(key)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                    format === key
                      ? "bg-[#111111] text-[#FACC15] ring-1 ring-inset ring-[#D4AF37]/60"
                      : "bg-white text-[#111111] ring-1 ring-inset ring-[#D4AF37]/35 hover:bg-[#D4AF37]/10",
                  )}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={download}
            disabled={saving || !product}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#D4AF37] bg-[#111111] px-4 text-[12.5px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {saving ? "Gerando imagem..." : "Baixar card em PNG"}
          </button>
          <p className="text-[11px] text-slate-400">
            O card usa a foto e o preço do produto escolhido, com a logo da loja. Baixe e suba direto no anúncio, no post
            ou no perfil do Google.
          </p>
        </div>

        <div className="flex justify-center lg:justify-end">
          {product ? (
            <div
              ref={cardRef}
              className={cn(
                "relative w-full max-w-[480px] overflow-hidden rounded-2xl bg-[#09090B] text-white ring-1 ring-[#D4AF37]/60",
                current.ratio,
              )}
            >
              {product.image_url ? (
                <Image src={product.image_url} fittingType="fill" className="absolute inset-0 h-full w-full" />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[#111111] text-[11px] font-bold uppercase tracking-[0.2em] text-[#D4AF37]/70">
                  {brand}
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent" />

              {onPromo && (
                <span className="absolute left-4 top-4 rounded-full border border-[#D4AF37] bg-[#111111]/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#FACC15]">
                  Promoção
                </span>
              )}

              <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4">
                <div className="flex items-center gap-2">
                  {config?.logo_url ? (
                    <span className="h-7 w-7 shrink-0 overflow-hidden rounded-lg ring-1 ring-[#D4AF37]/60">
                      <Image src={config.logo_url} fittingType="fill" className="h-full w-full" />
                    </span>
                  ) : null}
                  <span className="truncate font-heading text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15]">
                    {brand}
                  </span>
                </div>

                <p className="font-heading text-[22px] font-extrabold leading-tight">{product.name}</p>

                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-[26px] font-extrabold text-[#FACC15]">{brl(price)}</span>
                  {onPromo && (
                    <span className="text-[13px] font-semibold text-white/60 line-through">{brl(fullPrice)}</span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] font-semibold text-white/75">Delivery em {city}</span>
                  <span className="rounded-full bg-[#D4AF37] px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#09090B]">
                    Pedir agora
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid h-[240px] w-full max-w-[480px] place-items-center rounded-2xl border border-dashed border-slate-300 text-[12px] font-semibold text-slate-500">
              Cadastre um produto ativo para montar o card.
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}