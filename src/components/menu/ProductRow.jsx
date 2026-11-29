import { Pencil, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export const PRODUCT_STATUS = [
  { value: "ativo", label: "Ativo", active: "bg-emerald-500 text-white shadow-sm", dot: "bg-emerald-500" },
  { value: "pausado", label: "Pausado", active: "bg-slate-800 text-white shadow-sm", dot: "bg-slate-400" },
  { value: "esgotado", label: "Esgotado Hoje", active: "bg-red-500 text-white shadow-sm", dot: "bg-red-500" },
];

export default function ProductRow({ product, onStatus, onEdit, onDelete }) {
  const status = product.status || (product.available ? "ativo" : "pausado");
  const promo = Number(product.promo_price) || 0;
  const hasPromo = promo > 0 && promo < Number(product.price || 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-3 shadow-card transition hover:shadow-soft">
      <div className="flex gap-3">
        <div className="h-[70px] w-[70px] shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-orange-100 to-amber-50 text-base font-extrabold text-orange-400">
              {product.name?.slice(0, 1)}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="truncate text-[13.5px] font-semibold text-slate-900">{product.name}</p>
                {product.pdv_code && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
                    {product.pdv_code}
                  </span>
                )}
                {product.fractionable && (
                  <span className="rounded-md bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600">
                    Meio a meio
                  </span>
                )}
                {product.badge && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                      product.badge === "novidade" ? "bg-violet-50 text-violet-600" : "bg-amber-50 text-amber-700",
                    )}
                  >
                    {product.badge === "novidade" ? "Novidade" : "Recomendado"}
                  </span>
                )}
              </div>
              <p className="mt-0.5 line-clamp-1 text-[11.5px] text-slate-400">{product.description}</p>
            </div>

            <div className="shrink-0 text-right">
              {hasPromo ? (
                <>
                  <p className="text-[10.5px] font-semibold text-slate-400 line-through">De {brl(product.price)}</p>
                  <p className="font-heading text-[13.5px] font-extrabold text-emerald-600">por {brl(promo)}</p>
                </>
              ) : (
                <p className="font-heading text-[13.5px] font-extrabold text-slate-900">{brl(product.price)}</p>
              )}
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5">
              {PRODUCT_STATUS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStatus(product, option.value)}
                  className={cn(
                    "rounded-md px-2 py-1 text-[10.5px] font-bold transition",
                    status === option.value
                      ? option.active
                      : "text-slate-500 hover:bg-white hover:text-slate-700",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(product)}
                className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11.5px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(product)}
                aria-label="Excluir produto"
                className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}