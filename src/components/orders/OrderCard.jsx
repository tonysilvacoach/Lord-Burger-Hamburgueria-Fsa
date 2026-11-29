import { ArrowRight, CheckCheck, Clock, MapPin } from "lucide-react";
import ChannelBadge from "@/components/orders/ChannelBadge";
import PaymentBadge from "@/components/orders/PaymentBadge";
import { NEXT_ACTION, brl, formatElapsed, minutesSince, orderTotal } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function OrderCard({ order, now, onOpen, onMove }) {
  const minutes = minutesSince(order.placed_at, now);
  const late = minutes >= 20 && order.status !== "concluido";
  const action = NEXT_ACTION[order.status];
  const items = order.items || [];
  const shownItems = items.slice(0, 2);
  const remaining = items.length - shownItems.length;

  return (
    <article
      onClick={() => onOpen(order)}
      className={cn(
        "group cursor-pointer rounded-2xl border bg-card p-3.5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft",
        late ? "border-red-200" : "border-border hover:border-slate-300",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-heading text-[13.5px] font-extrabold tracking-tight text-slate-900">
            #{order.number}
          </span>
          <ChannelBadge channel={order.channel} />
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold",
            late ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500",
          )}
          title={late ? "Acima de 20 minutos" : "Tempo desde o pedido"}
        >
          <Clock className={cn("h-3 w-3", late && "animate-pulse")} />
          {formatElapsed(minutes)}
        </span>
      </div>

      <p className="mt-2 text-[13px] font-semibold text-slate-800">{order.customer_name}</p>

      <ul className="mt-1.5 space-y-0.5">
        {shownItems.map((item, index) => (
          <li key={index} className="flex gap-1.5 text-[11.5px] leading-snug text-slate-500">
            <span className="font-semibold text-slate-600">{item.qty}x</span>
            <span className="truncate">{item.name}</span>
          </li>
        ))}
        {remaining > 0 && (
          <li className="text-[11px] font-medium text-slate-400">+ {remaining} outro{remaining > 1 ? "s" : ""} item{remaining > 1 ? "s" : ""}</li>
        )}
      </ul>

      {order.address?.district && order.status === "saiu_entrega" && (
        <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
          <MapPin className="h-3 w-3" /> {order.address.district}
        </p>
      )}

      <div className="my-2.5 h-px bg-slate-100" />

      <div className="flex items-center justify-between gap-2">
        <PaymentBadge order={order} />
        <span className="font-heading text-[13px] font-extrabold text-slate-900">{brl(orderTotal(order))}</span>
      </div>

      {action ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onMove(order.id, action.next);
          }}
          className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-[12px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 active:scale-[0.99]"
        >
          {action.label}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ) : (
        <div className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-50 text-[12px] font-bold text-emerald-600">
          <CheckCheck className="h-3.5 w-3.5" />
          Pedido concluído
        </div>
      )}
    </article>
  );
}