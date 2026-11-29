import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChefHat, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import useOrders from "@/hooks/useOrders";
import useStoreConfig from "@/lib/storeConfig";
import { formatElapsed, minutesSince } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/cozinha")({
  head: () => ({ meta: [{ title: "Cozinha (KDS)" }] }),
  component: CozinhaPage,
});

function CozinhaPage() {
  const { orders, loading } = useOrders();
  const { config } = useStoreConfig();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20000);
    return () => window.clearInterval(id);
  }, []);

  const warn = Number(config?.kds_warn_minutes ?? 15);
  const preparing = orders
    .filter((order) => order.status === "em_preparo")
    .sort((a, b) => new Date(a.placed_at) - new Date(b.placed_at));
  const ready = orders
    .filter((order) => order.status === "pronto")
    .sort((a, b) => new Date(a.placed_at) - new Date(b.placed_at));

  const advance = async (order) => {
    const next = order.status === "em_preparo" ? "pronto" : "saiu_entrega";
    await base44.entities.Order.update(order.id, { status: next });
    toast.success(`Pedido #${order.number} ${next === "pronto" ? "pronto" : "despachado"}`);
  };

  const column = (title, list, accent, actionLabel) => (
    <section className="flex min-h-[320px] flex-col rounded-2xl border border-border bg-card shadow-card">
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("h-2 w-2 rounded-full", accent)} />
          <h2 className="font-heading text-[13px] font-bold uppercase tracking-wide text-slate-700">{title}</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">{list.length}</span>
      </header>

      <div className="flex-1 space-y-2.5 p-3">
        {list.length === 0 && (
          <p className="py-10 text-center text-[12px] text-slate-400">Nenhum pedido nesta etapa.</p>
        )}
        {list.map((order) => {
          const mins = minutesSince(order.placed_at, now);
          const late = mins >= warn;
          return (
            <article key={order.id} className="rounded-xl border border-border bg-white p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-[15px] font-extrabold text-slate-900">#{order.number}</p>
                  <p className="text-[11.5px] text-slate-500">{order.customer_name}</p>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-bold",
                    late ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500",
                  )}
                >
                  <Clock className="h-3 w-3" />
                  {formatElapsed(mins)}
                </span>
              </div>

              <ul className="mt-2 space-y-0.5">
                {(order.items || []).map((item, index) => (
                  <li key={`${order.id}-${index}`} className="text-[12px] text-slate-600">
                    <span className="font-bold text-slate-800">{item.qty}x</span> {item.name}
                  </li>
                ))}
              </ul>

              {config?.kds_show_notes !== false && order.note && (
                <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                  {order.note}
                </p>
              )}

              <button
                type="button"
                onClick={() => advance(order)}
                className="mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 text-[11.5px] font-bold text-white transition hover:bg-slate-800"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {actionLabel}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1380px] space-y-4 px-4 py-5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-orange-500">
            <ChefHat className="h-4 w-4" />
          </span>
          <div>
            <p className="font-heading text-[14px] font-bold text-slate-900">Cozinha em tempo real</p>
            <p className="text-[11.5px] text-slate-400">Pedidos entram aqui assim que são aceitos</p>
          </div>
        </div>
        <p className="text-[12px] text-slate-400">
          {loading ? "Carregando..." : `${preparing.length + ready.length} pedidos na cozinha`}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {column("Em preparo", preparing, "bg-sky-500", "Marcar pronto")}
        {column("Pronto", ready, "bg-teal-500", "Despachar")}
      </div>
    </div>
  );
}