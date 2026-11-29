import { brl, CHANNELS, orderSubtotal, orderTotal } from "@/lib/format";
import { paymentLabel } from "@/components/orders/PaymentBadge";

const line = (left, right) =>
  `<div style="display:flex;justify-content:space-between;gap:8px"><span>${left}</span><span>${right}</span></div>`;

export function buildReceiptHtml(order, storeName = "ChefFlow Burger") {
  const items = (order.items || [])
    .map((item) => {
      const addons = (item.addons || [])
        .map((addon) => `<div style="padding-left:10px">+ ${addon.name}</div>`)
        .join("");
      return `${line(
        `${item.qty}x ${item.name}`,
        brl((Number(item.unit_price || 0) + (item.addons || []).reduce((a, x) => a + Number(x.price || 0), 0)) * item.qty),
      )}${addons}`;
    })
    .join("");

  const placed = new Date(order.placed_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

  return `
    <div style="text-align:center;font-weight:700;font-size:13px;letter-spacing:.06em">${storeName.toUpperCase()}</div>
    <div style="text-align:center">Cardápio Digital & Delivery</div>
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    <div style="text-align:center;font-weight:700">PEDIDO #${order.number}</div>
    <div style="text-align:center">${placed}</div>
    <div style="text-align:center">Origem: ${CHANNELS[order.channel] || "—"}</div>
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    <div style="font-weight:700">CLIENTE</div>
    <div>${order.customer_name}</div>
    <div>${order.phone || ""}</div>
    ${order.address ? `<div>${order.address.street}, ${order.address.number}${order.address.complement ? ` - ${order.address.complement}` : ""}</div><div>${order.address.district} · ${order.address.city}</div>` : ""}
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    <div style="font-weight:700">ITENS</div>
    ${items}
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    ${line("Subtotal", brl(orderSubtotal(order)))}
    ${line("Taxa de entrega", brl(order.delivery_fee || 0))}
    <div style="font-weight:700;font-size:12px">${line("TOTAL", brl(orderTotal(order)))}</div>
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    ${line("Pagamento", paymentLabel(order))}
    ${order.note ? `<div style="margin-top:6px;font-weight:700">OBSERVAÇÃO</div><div>${order.note}</div>` : ""}
    <div style="border-top:1px dashed #000;margin:6px 0"></div>
    <div style="text-align:center">Obrigado pela preferência!</div>
    <div style="text-align:center">chefflow.com.br</div>
  `;
}

export function printReceipt(order, storeName) {
  const previous = document.getElementById("print-receipt");
  if (previous) previous.remove();

  const node = document.createElement("div");
  node.id = "print-receipt";
  node.innerHTML = buildReceiptHtml(order, storeName);
  document.body.appendChild(node);

  window.print();
  window.setTimeout(() => node.remove(), 800);
}