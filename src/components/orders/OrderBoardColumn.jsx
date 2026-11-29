import OrderCard from "@/components/orders/OrderCard";
import { STATUS_META, brl, orderTotal } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function OrderBoardColumn({ status, orders, now, onOpen, onMove }) {
  const meta = STATUS_META[status];
  const revenue = orders.reduce((sum, order) => sum + orderTotal(order), 0);

  return (
    <section className="flex h-full w-[300px] shrink-0 flex-col rounded-2xl border border-border bg-slate-100/50">
      <header className="flex items-center gap-2 px-3.5 pb-2 pt-3.5">
        <span className={cn("h-2 w-2 rounded-full", meta.column)} />
        <h2 className="font-heading text-[13px] font-bold text-slate-800">{meta.label}</h2>
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1.5 text-[10.5px] font-bold text-slate-500 ring-1 ring-slate-200">
          {orders.length}
        </span>
        <span className="ml-auto text-[11px] font-semibold text-slate-400">{brl(revenue)}</span>
      </header>
      <p className="px-3.5 pb-2.5 text-[10.5px] font-medium uppercase tracking-[0.1em] text-slate-400">
        {meta.sub}
      </p>

      <div className="thin-scrollbar flex-1 space-y-2.5 overflow-y-auto px-2.5 pb-3">
        {orders.length === 0 ? (
          <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-300/70 text-[11.5px] font-medium text-slate-400">
            Nenhum pedido aqui
          </div>
        ) : (
          orders.map((order) => (
            <OrderCard key={order.id} order={order} now={now} onOpen={onOpen} onMove={onMove} />
          ))
        )}
      </div>
    </section>
  );
}