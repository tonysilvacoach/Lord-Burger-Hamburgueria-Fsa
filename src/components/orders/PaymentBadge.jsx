import { Banknote, CreditCard, QrCode } from "lucide-react";
import { brl } from "@/lib/format";
import { cn } from "@/lib/utils";

const MAP = {
  pix: { Icon: QrCode, tone: "bg-emerald-50 text-emerald-700 ring-emerald-200/70" },
  cartao: { Icon: CreditCard, tone: "bg-sky-50 text-sky-700 ring-sky-200/70" },
  dinheiro: { Icon: Banknote, tone: "bg-amber-50 text-amber-700 ring-amber-200/70" },
};

export function paymentLabel(order) {
  if (order?.payment_method === "pix") return "Pix Pago";
  if (order?.payment_method === "cartao") return "Cartão na Entrega";
  if (order?.payment_method === "dinheiro") {
    return order.change_for ? `Dinheiro · Troco p/ ${brl(order.change_for)}` : "Dinheiro";
  }
  return "Pagamento a combinar";
}

export default function PaymentBadge({ order, className }) {
  const { Icon, tone } = MAP[order?.payment_method] ?? MAP.pix;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset",
        tone,
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      {paymentLabel(order)}
    </span>
  );
}