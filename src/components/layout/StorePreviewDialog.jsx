import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { Plus, Store } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useStoreConfig from "@/lib/storeConfig";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function StorePreviewDialog({ open, onOpenChange, storeOpen = true }) {
  const { config } = useStoreConfig();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    base44.entities.Product.list("-created_date", 40).then((items) => {
      setProducts(items.filter((product) => product.available !== false));
    });
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] gap-0 border-0 bg-transparent p-0 shadow-none">
        <DialogTitle className="sr-only">Prévia da loja online</DialogTitle>
        <div className="overflow-hidden rounded-[2rem] border border-slate-800/10 bg-white shadow-2xl">
          <div className="relative h-32 bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400">
            <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_20%_20%,white,transparent_45%),radial-gradient(circle_at_80%_0%,white,transparent_40%)]" />
            <div className="absolute bottom-3 left-4 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-white/70 bg-white text-orange-500">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <p className="font-heading text-[15px] font-extrabold text-white">
                  {config?.store_name || "Sua loja"}
                </p>
                <p className="text-[11px] font-medium text-white/80">{config?.tagline || "Cardápio digital"}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                storeOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500",
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", storeOpen ? "bg-emerald-500" : "bg-slate-400")} />
              {storeOpen ? `Aberto agora · ${config?.avg_prep_time || 35}–${(config?.avg_prep_time || 35) + 10} min` : "Loja pausada"}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Entrega em {config?.city || "sua região"}
            </span>
          </div>

          <div className="max-h-[340px] divide-y divide-slate-100 overflow-y-auto">
            {products.length === 0 && (
              <p className="px-4 py-8 text-center text-[12px] text-slate-400">
                Nenhum item disponível no momento.
              </p>
            )}
            {products.map((product) => (
              <div key={product.id} className="flex gap-3 p-3.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-slate-900">{product.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-slate-500">
                    {product.description}
                  </p>
                  <p className="mt-1.5 text-[12.5px] font-bold text-slate-900">{brl(product.price)}</p>
                </div>
                <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {product.image_url ? (
                    <Image src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-orange-100 to-amber-50 text-base font-extrabold text-orange-400">
                      {product.name?.slice(0, 1)}
                    </div>
                  )}
                  <span className="absolute -bottom-1.5 -right-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-white bg-orange-500 text-white">
                    <Plus className="h-3 w-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2.5 text-white">
              <span className="text-[12px] font-medium text-white/70">Sua sacola</span>
              <span className="text-[12.5px] font-bold">Finalizar pedido</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}