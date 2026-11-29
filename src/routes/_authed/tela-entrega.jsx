import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bike, Clock, MapPin, PackageCheck } from "lucide-react";
import useOrders from "@/hooks/useOrders";
import { formatElapsed, minutesSince } from "@/lib/format";

export const Route = createFileRoute("/_authed/tela-entrega")({
  head: () => ({ meta: [{ title: "Tela de entrega (TV)" }] }),
  component: TelaEntregaPage,
});

function TelaEntregaPage() {
  const { orders } = useOrders();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const ready = orders.filter((order) => order.status === "pronto");
  const transit = orders.filter((order) => order.status === "saiu_entrega");

  const card = (order, accent) => (
    <article
      key={order.id}
      className="rounded-2xl border border-slate-700 bg-slate-800/60 px-5 py-4 backdrop-blur"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-heading text-[34px] font-extrabold leading-none text-white">#{order.number}</p>
          <p className="mt-1 text-[15px] font-semibold text-slate-200">{order.customer_name}</p>
          <p className="mt-1 flex items-center gap-1 text-[12px] text-slate-400">
            <MapPin className="h-3.5 w-3.5" />
            {order.address?.district || "Retirada no balcão"}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${accent}`}>
          {order.status === "pronto" ? "Pronto" : "Em rota"}
        </span>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[12px] text-slate-400">
        <Clock className="h-3.5 w-3.5" />
        {formatElapsed(minutesSince(order.placed_at, now))} desde o pedido
        {order.courier_name ? ` · ${order.courier_name}` : ""}
      </p>
    </article>
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-900 px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-[1380px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-[22px] font-extrabold text-white">Acompanhe seu pedido</h1>
            <p className="text-[13px] text-slate-400">Atualiza automaticamente a cada 15 segundos</p>
          </div>
          <p className="rounded-full bg-slate-800 px-3 py-1.5 text-[12px] font-semibold text-slate-300">
            {ready.length + transit.length} pedidos em acompanhamento
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-heading text-[14px] font-bold uppercase tracking-wide text-teal-300">
            <PackageCheck className="h-4 w-4" />
            Prontos para retirada
          </h2>
          {ready.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-center text-[13px] text-slate-500">
              Nenhum pedido pronto no momento.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ready.map((order) => card(order, "bg-teal-500/20 text-teal-300"))}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 font-heading text-[14px] font-bold uppercase tracking-wide text-violet-300">
            <Bike className="h-4 w-4" />
            Saiu para entrega
          </h2>
          {transit.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-700 px-4 py-8 text-center text-[13px] text-slate-500">
              Nenhuma entrega em rota agora.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {transit.map((order) => card(order, "bg-violet-500/20 text-violet-300"))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}