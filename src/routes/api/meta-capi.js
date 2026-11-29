import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { normalizePhone, sha256Hex } from "@/lib/whatsapp.server";

// Envia o evento Purchase para a Meta Conversions API quando o pedido é concluído.
// Chamado pelo workflow "Meta CAPI ao concluir pedido".
export const Route = createFileRoute("/api/meta-capi")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
        }

        let body = {};
        try {
          body = await request.json();
        } catch {
          body = {};
        }
        const orderId = body?.order_id;
        if (!orderId) return Response.json({ ok: false, error: "order_id obrigatório" }, { status: 400 });

        const db = (context.getBase44?.() || (await import("@/api/base44Server")).default).asServiceRole;
        const order = await db.entities.Order.get(orderId).catch(() => null);
        if (!order) return Response.json({ ok: false, error: "Pedido não encontrado" }, { status: 404 });
        if (order.status !== "concluido") {
          return Response.json({ ok: true, sent: false, reason: "Pedido não está concluído." });
        }

        const config = (await db.entities.StoreConfig.list("-created_date", 1))[0] || {};
        const pixelId = config.meta_pixel_id;
        const token = config.meta_capi_token;
        if (!pixelId || !token) {
          return Response.json({ ok: true, sent: false, reason: "Pixel ou token da Meta não configurado." });
        }

        const phone = normalizePhone(order.phone || "");
        if (!phone) return Response.json({ ok: true, sent: false, reason: "Pedido sem telefone." });

        const event = {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: `order-${order.number || order.id}`,
          action_source: "website",
          user_data: { ph: [await sha256Hex(phone)], country: [await sha256Hex("br")] },
          custom_data: {
            currency: "BRL",
            value: Number(order.total || 0),
            order_id: order.id,
            content_type: "product",
          },
        };

        const response = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: [event], access_token: token }),
        });
        const result = await response.json().catch(() => ({}));

        return Response.json({ ok: response.ok, sent: response.ok, status: response.status, result });
      },
    },
  },
});