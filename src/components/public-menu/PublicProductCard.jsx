import { Minus, Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { brl } from "@/lib/format";

export default function PublicProductCard({ product, qty = 0, disabled, onAdd, onRemove }) {
  return (
    <article className="flex gap-3 rounded-2xl border border-[#D4AF37]/30 bg-white p-3 shadow-card">
      {product.image_url ? (
        <Image
          src={product.image_url}
          alt={product.name}
          className="h-20 w-20 shrink-0 rounded-xl object-cover"
        />
      ) : (
        <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-slate-100 text-[10.5px] font-semibold text-slate-400">
          sem foto
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="font-heading text-[13.5px] font-bold leading-tight text-[#111111]">{product.name}</h3>
          {product.badge && (
            <span className="rounded-md border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-[#7A5F14]">
              {product.badge === "novidade" ? "Novidade" : "Recomendado"}
            </span>
          )}
        </div>
        {product.description && (
          <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-[#4B5563]">{product.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="flex items-baseline gap-1.5">
            <span className="text-[13px] font-bold text-[#111111]">{brl(product.price)}</span>
            {product.promo && product.full_price > product.price && (
              <span className="text-[10.5px] text-slate-400 line-through">{brl(product.full_price)}</span>
            )}
          </span>

          {qty > 0 ? (
            <div className="flex items-center gap-1 rounded-full border border-border px-1">
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remover ${product.name}`}
                className="grid h-7 w-7 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-4 text-center text-[12px] font-bold text-slate-900">{qty}</span>
              <button
                type="button"
                onClick={onAdd}
                aria-label={`Adicionar ${product.name}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-[#D4AF37] bg-[#111111] text-[#FACC15] transition hover:bg-[#1c1c1c]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onAdd}
              disabled={disabled}
              aria-label={`Adicionar ${product.name}`}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D4AF37] bg-[#111111] px-3 text-[11.5px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}