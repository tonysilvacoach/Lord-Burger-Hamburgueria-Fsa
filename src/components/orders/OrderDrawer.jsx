import { ArrowRight, Clock, MapPin, MessageCircle, Printer, StickyNote, User } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import ChannelBadge from "@/components/orders/ChannelBadge";
import PaymentBadge from "@/components/orders/PaymentBadge";
import {
  NEXT_ACTION,
  STATUS_META,
  brl,
  formatElapsed,
  minutesSince,
  orderSubtotal,
  orderTotal,
  whatsappLink,
} from "@/lib/format";
import { printReceipt } from "@/lib/printReceipt";
import { cn } from "@/lib/utils";

export default function OrderDrawer({ order, open, onOpenChange, now, onMove }) {
  if (!order) return null;

  const minutes = minutesSince(order.placed_at, now);
  const late = minutes >= 20 && order.status !== "concluido";
  const action = NEXT_ACTION[order.status];
  const status = STATUS_META[order.status];
  const subtotal = orderSubtotal(order);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 border-l border-border p-0 sm:max-w-[460px]">
        <SheetTitle className="sr-only">Detalhes do pedido #{order.number}</SheetTitle>

        <div className="border-b border-border px-5 pb-4 pt-5">
          <div className="flex items-center gap-2">
            <span className="font-heading text-xl font-extrabold tracking-tight text-slate-900">
              #{order.number}
            </span>
            <ChannelBadge channel={order.channel} />
            <span
              className={cn(
                "ml-auto inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ring-1 ring-inset",
                late ? "bg-red-50 text-red-600 ring-red-200/70" : "bg-slate-100 text-slate-500 ring-slate-200/70",
              )}
            >
              <Clock className="h-3 w-3" />
              {formatElapsed(minutes)}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold ring-1 ring-inset", status.chip)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", status.dot)} />
              {status.label}
            </span>
            {late && (
              <span className="text-[11px] font-semibold text-red-600">
                Acima do tempo ideal de 20 min
              </span>
            )}
          </div>
        </div>

        <div className="thin-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
              <User className="h-3 w-3" /> Cliente
            </h3>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-slate-900">{order.customer_name}</p>
                <p className="text-[12px] text-slate-500">{order.phone}</p>
              </div>
              <a
                href={`${whatsappLink(order.phone)}?text=${encodeURIComponent(`Olá ${order.customer_name.split(" ")[0]}, aqui é da ChefFlow sobre o pedido #${order.number}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-emerald-500 px-2.5 text-[11.5px] font-bold text-white transition hover:bg-emerald-600"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            </div>
          </section>

          <section>
            <h3 className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
              <MapPin className="h-3 w-3" /> Entrega
            </h3>
            <div className="rounded-xl border border-border bg-white p-3 text-[12.5px] leading-relaxed text-slate-600">
              <p className="font-semibold text-slate-900">
                {order.address?.street}, {order.address?.number}
              </p>
              {order.address?.complement && <p>{order.address.complement}</p>}
              <p>
                {order.address?.district} · {order.address?.city}
              </p>
              <p className="text-slate-400">CEP {order.address?.zip}</p>
            </div>
          </section>

          {order.note && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                <StickyNote className="h-3 w-3" /> Observação
              </h3>
              <p className="rounded-xl border border-amber-200/70 bg-amber-50 p-3 text-[12.5px] leading-relaxed text-amber-800">
                {order.note}
              </p>
            </section>
          )}

          <section>
            <h3 className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
              Itens do pedido
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-border bg-white">
              {(order.items || []).map((item, index) => {
                const addonsTotal = (item.addons || []).reduce((sum, addon) => sum + Number(addon.price || 0), 0);
                return (
                  <div key={index} className="flex gap-3 p-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-[11px] font-bold text-slate-600">
                      {item.qty}x
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-slate-900">{item.name}</p>
                      {(item.addons || []).length > 0 && (
                        <ul className="mt-1 space-y-0.5">
                          {item.addons.map((addon, addonIndex) => (
                            <li key={addonIndex} className="flex justify-between text-[11.5px] text-slate-500">
                              <span>+ {addon.name}</span>
                              <span>{brl(addon.price)}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="whitespace-nowrap text-[12.5px] font-semibold text-slate-700">
                      {brl((Number(item.unit_price || 0) + addonsTotal) * item.qty)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-1.5 rounded-xl border border-border bg-white p-3.5">
            <div className="flex justify-between text-[12.5px] text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-700">{brl(subtotal)}</span>
            </div>
            <div className="flex justify-between text-[12.5px] text-slate-500">
              <span>Taxa de entrega</span>
              <span className="font-medium text-slate-700">{brl(order.delivery_fee || 0)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
              <span className="text-[12.5px] font-semibold text-slate-900">Total</span>
              <span className="font-heading text-base font-extrabold text-slate-900">{brl(orderTotal(order))}</span>
            </div>
            <div className="pt-1">
              <PaymentBadge order={order} />
            </div>
          </section>
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={() => printReceipt(order)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-[12.5px] font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4 text-slate-400" />
            Imprimir Cupom 80mm
          </button>
          {action && (
            <button
              type="button"
              onClick={() => {
                onMove(order.id, action.next);
                onOpenChange(false);
              }}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600"
            >
              {action.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}