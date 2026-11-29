import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, MapPin, ShoppingBag, Store } from "lucide-react";
import { getPublicMenu } from "@/lib/menu-fns";
import PublicProductCard from "@/components/public-menu/PublicProductCard";
import PublicCartSheet from "@/components/public-menu/PublicCartSheet";
import { Image } from "@/components/ui/image";
import { brl } from "@/lib/format";
import { captureUtm, initPixels, trackFunnel } from "@/lib/tracking";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cardapio-digital")({
  loader: () => getPublicMenu(),
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.store?.name || "Cardápio"} · Cardápio digital` },
      { name: "description", content: loaderData?.store?.tagline || "Peça pelo cardápio digital da loja." },
    ],
  }),
  component: PublicMenuPage,
});

function PublicMenuPage() {
  const { store, categories, products } = Route.useLoaderData();
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState("todos");

  const closed = !store.open_now || !store.accept_orders;

  useEffect(() => {
    captureUtm();
    initPixels({
      metaPixelId: store.tracking?.meta_pixel_id,
      ga4Id: store.tracking?.ga4_id,
      gtmId: store.tracking?.gtm_id,
    });
    trackFunnel("view_content");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groups = useMemo(() => {
    const order = categories.map((category) => category.name);
    const map = new Map();
    for (const product of products) {
      if (!map.has(product.category)) map.set(product.category, []);
      map.get(product.category).push(product);
    }
    return [...map.keys()]
      .sort((a, b) => {
        const indexA = order.indexOf(a);
        const indexB = order.indexOf(b);
        return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
      })
      .map((name) => ({ name, items: map.get(name) }));
  }, [categories, products]);

  const shown = active === "todos" ? groups : groups.filter((group) => group.name === active);

  const qtyOf = (id) => cart.find((item) => item.id === id)?.qty ?? 0;

  const add = (product) => {
    trackFunnel("add_to_cart", { value: product.price });
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id);
      if (found) return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      return [...prev, { id: product.id, name: product.name, price: product.price, qty: 1 }];
    });
  };

  const changeQty = (id, delta) =>
    setCart((prev) =>
      prev.flatMap((item) => {
        if (item.id !== id) return [item];
        const qty = item.qty + delta;
        return qty > 0 ? [{ ...item, qty }] : [];
      }),
    );

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  const openCart = () => {
    trackFunnel("initiate_checkout", { value: subtotal });
    setCartOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="border-b border-[#D4AF37]/30 bg-[#09090B] text-white">
        {store.banner_url && (
          <div className="relative aspect-[3/1] w-full overflow-hidden bg-slate-900">
            <Image src={store.banner_url} fittingType="fill" className="h-full w-full" />
          </div>
        )}
        {store.banner_url && (
          <div className="bg-[#09090B] px-4 py-2 lg:px-8">
            <div className="mx-auto h-[2px] max-w-[1080px] bg-gradient-to-r from-[#D4AF37]/15 via-[#FACC15] to-[#D4AF37]/15" />
          </div>
        )}
        <div className="px-4 py-6 lg:px-8">
        <div className="mx-auto max-w-[1080px]">
          <div className="flex items-center gap-3">
            {store.logo_url ? (
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-2xl bg-white/10 ring-1 ring-[#D4AF37]/50">
                <Image src={store.logo_url} fittingType="fill" className="h-full w-full" />
              </span>
            ) : (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-[#D4AF37] ring-1 ring-[#D4AF37]/50">
                <Store className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0">
              <h1 className="truncate font-heading text-xl font-extrabold leading-tight">{store.name}</h1>
              {store.tagline && <p className="truncate text-[12px] text-[#D4AF37]">{store.tagline}</p>}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1", closed ? "border-white/15 bg-white/5 text-white/70" : "border-[#D4AF37]/50 bg-[#D4AF37]/10 text-[#FACC15]")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", closed ? "bg-slate-400" : "bg-[#D4AF37]")} />
              {closed ? "Fechado para pedidos" : "Aberto agora"}
            </span>
            {store.avg_prep_time > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-white/5 px-2.5 py-1 text-white">
                <Clock className="h-3 w-3" />
                ~{store.avg_prep_time} min
              </span>
            )}
            {store.min_order > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-white/5 px-2.5 py-1 text-white">
                Pedido mínimo {brl(store.min_order)}
              </span>
            )}
            {store.free_delivery_above > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-white/5 px-2.5 py-1 text-white">
                Entrega grátis acima de {brl(store.free_delivery_above)}
              </span>
            )}
          </div>

          {(store.address || store.city) && (
            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#D4AF37]">
              <MapPin className="h-3 w-3" />
              {[store.address, store.city].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        </div>
      </header>

      {closed && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-[12px] font-semibold text-amber-800 lg:px-8">
          A loja está fechada para novos pedidos. Volte no horário de funcionamento.
        </div>
      )}

      {groups.length > 0 && (
        <nav className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="no-scrollbar mx-auto flex max-w-[1080px] gap-1.5 overflow-x-auto px-4 py-2.5 lg:px-8">
            {[{ name: "todos", label: "Tudo" }, ...groups.map((group) => ({ name: group.name, label: group.name }))].map(
              (item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActive(item.name)}
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                    active === item.name
                      ? "bg-[#111111] text-[#FACC15] ring-1 ring-inset ring-[#D4AF37]/60"
                      : "bg-white text-[#111111] ring-1 ring-inset ring-[#D4AF37]/35 hover:bg-[#D4AF37]/10",
                  )}
                >
                  {item.label}
                </button>
              ),
            )}
          </div>
        </nav>
      )}

      <main className="mx-auto max-w-[1080px] space-y-6 px-4 py-5 lg:px-8">
        {shown.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center">
            <ShoppingBag className="mx-auto h-6 w-6 text-slate-300" />
            <p className="mt-2 text-[13px] font-semibold text-slate-600">Cardápio em atualização</p>
            <p className="mt-1 text-[12px] text-slate-400">Nenhum item disponível para pedido agora.</p>
          </div>
        )}

        {shown.map((group) => (
          <section key={group.name}>
            <h2 className="mb-2 font-heading text-[14px] font-extrabold text-slate-900">{group.name}</h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((product) => (
                <PublicProductCard
                  key={product.id}
                  product={product}
                  qty={qtyOf(product.id)}
                  disabled={closed}
                  onAdd={() => add(product)}
                  onRemove={() => changeQty(product.id, -1)}
                />
              ))}
            </div>
          </section>
        ))}
      </main>

      {count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="mx-auto flex max-w-[1080px] items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-slate-500">
                {count} {count === 1 ? "item" : "itens"}
              </p>
              <p className="font-heading text-[15px] font-extrabold text-slate-900">{brl(subtotal)}</p>
            </div>
            <button
              type="button"
              onClick={openCart}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#D4AF37] bg-[#111111] px-5 text-[13px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c]"
            >
              <ShoppingBag className="h-4 w-4" />
              Ver carrinho
            </button>
          </div>
        </div>
      )}

      <PublicCartSheet
        open={cartOpen}
        onOpenChange={setCartOpen}
        cart={cart}
        store={store}
        onQty={changeQty}
        onClear={() => setCart([])}
      />
    </div>
  );
}