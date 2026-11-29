import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";

const toNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const daysAgo = (days) => Date.now() - days * 86400000;
const MAX_CREATES = 50;

const messageFor = ({ blastType, name, discount, city }) => {
  const first = (name || "").split(" ")[0] || "tudo bem";
  if (blastType === "recuperacao_15min") {
    return `Oi ${first}! Vi que seu pedido ficou esperando 😊 Fechando agora você ganha ${discount}% de desconto. Quer que eu envie o link do cardápio?`;
  }
  if (blastType === "recompra_semanal") {
    return `Oi ${first}! Sua última compra foi há alguns dias e já estamos com saudade 🍔 Bora repetir? Entrega rápida em ${city}.`;
  }
  return `Oi ${first}! Faz um tempinho que você não pede com a gente. Volte hoje e aproveite as novidades do cardápio em ${city}.`;
};

// Rotina da Marta: identifica carrinhos abandonados, recompra e clientes inativos
// e alimenta a entidade CRMAutomation com disparos pendentes de aprovação.
export const Route = createFileRoute("/api/crm/rotina")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
        }

        const db = (context.getBase44?.() || (await import("@/api/base44Server")).default).asServiceRole;
        const [configs, conversations, customers, existing] = await Promise.all([
          db.entities.StoreConfig.list("-created_date", 1),
          db.entities.WhatsAppConversation.list("-updated_at", 200),
          db.entities.Customer.list("-last_order_at", 200),
          db.entities.CRMAutomation.list("-created_date", 200),
        ]);
        const config = configs?.[0] || {};
        const restaurantId = config.id || "";
        const city = config.city || "Formosa";
        const discount = toNumber(config.cart_recovery_discount) || 10;
        const recoveryMinutes = toNumber(config.cart_recovery_minutes) || 20;
        const inactiveDays = toNumber(config.inactive_days) || 30;

        const alreadyQueued = (phone, blastType, windowMs) =>
          (existing || []).some(
            (item) =>
              item.customer_phone === phone &&
              item.blast_type === blastType &&
              new Date(item.created_date || 0).getTime() >= daysAgo(windowMs / 86400000),
          );

        const customersByPhone = new Map(
          (customers || []).map((customer) => [String(customer.phone || ""), customer]),
        );
        const candidates = [];

        // 1) Carrinhos abandonados / conversas sem fechamento
        for (const conversation of conversations || []) {
          if (conversation.funnel_status === "convertido") continue;
          const updated = new Date(conversation.updated_at || conversation.created_date || 0).getTime();
          if (!updated || Date.now() - updated < recoveryMinutes * 60000) continue;
          const customer = customersByPhone.get(String(conversation.customer_phone || ""));
          candidates.push({
            blast_type: "recuperacao_15min",
            customer_phone: conversation.customer_phone,
            customer_name: conversation.customer_name || customer?.name || "",
            customer_id: customer?.id || "",
          });
        }

        // 2) Clientes recorrentes no padrão de compra (recompra semanal)
        for (const customer of customers || []) {
          if (toNumber(customer.total_orders) < 2) continue;
          const last = new Date(customer.last_order_at || 0).getTime();
          if (!last || Date.now() - last < 7 * 86400000) continue;
          candidates.push({
            blast_type: "recompra_semanal",
            customer_phone: customer.phone,
            customer_name: customer.name || "",
            customer_id: customer.id,
          });
        }

        // 3) Clientes inativos (quando a loja ativou o disparo)
        if (config.inactive_blast !== false) {
          for (const customer of customers || []) {
            const last = new Date(customer.last_order_at || 0).getTime();
            if (!last || Date.now() - last < inactiveDays * 86400000) continue;
            candidates.push({
              blast_type: "cliente_inativo",
              customer_phone: customer.phone,
              customer_name: customer.name || "",
              customer_id: customer.id,
            });
          }
        }

        const created = [];
        const seen = new Set();
        for (const candidate of candidates) {
          if (created.length >= MAX_CREATES) break;
          if (!candidate.customer_phone) continue;
          const key = `${candidate.customer_phone}-${candidate.blast_type}`;
          if (seen.has(key)) continue;
          seen.add(key);

          const windowMs =
            candidate.blast_type === "recuperacao_15min"
              ? 86400000
              : candidate.blast_type === "recompra_semanal"
                ? 7 * 86400000
                : inactiveDays * 86400000;
          if (alreadyQueued(candidate.customer_phone, candidate.blast_type, windowMs)) continue;

          const record = await db.entities.CRMAutomation.create({
            restaurant_id: restaurantId,
            customer_id: candidate.customer_id,
            customer_name: candidate.customer_name,
            customer_phone: candidate.customer_phone,
            blast_type: candidate.blast_type,
            message_sent: messageFor({
              blastType: candidate.blast_type,
              name: candidate.customer_name,
              discount,
              city,
            }),
            send_status: "pendente",
          });
          created.push({ id: record.id, type: candidate.blast_type, phone: candidate.customer_phone });
        }

        return Response.json({
          ok: true,
          conversations: (conversations || []).length,
          customers: (customers || []).length,
          created: created.length,
          items: created,
        });
      },
    },
  },
});