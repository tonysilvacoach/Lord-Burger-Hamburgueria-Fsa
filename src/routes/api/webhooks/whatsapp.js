import { createFileRoute } from "@tanstack/react-router";
import { extractMessages, handleInbound, verifyChallenge, verifyWebhook } from "@/lib/whatsapp.server";

export const Route = createFileRoute("/api/webhooks/whatsapp")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("diag") === "1") {
          try {
            const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
            const list = await base44.asServiceRole.entities.WhatsAppConversation.list("-updated_at", 1);
            const c = list?.at(0) || null;
            return Response.json({
              ok: true,
              lastPhone: c?.customer_phone || null,
              lastUpdated: c?.updated_at || null,
              lastMessage: c?.last_message || null,
              lastDeliveryDebug: c?.messages?.at(-1) || null,
            });
          } catch (err) {
            return Response.json({ ok: false, dbError: err?.message || String(err) });
          }
        }
        const check = verifyChallenge(url);
        if (!check.ok) return Response.json({ ok: false, error: check.reason }, { status: check.status });
        return new Response(check.challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
      },
      POST: async ({ request, context }) => {
        const rawBody = await request.text();
        const check = await verifyWebhook(request, rawBody);
        if (!check.ok) return Response.json({ ok: false, error: check.reason }, { status: check.status });
        let payload = {};
        try { payload = JSON.parse(rawBody || "{}"); } catch { return Response.json({ ok: false, error: "JSON invalido." }, { status: 400 }); }
        const messages = extractMessages(payload);
        if (!messages.length) return Response.json({ ok: true, processed: 0 });
        const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
        const results = [];
        for (const message of messages.slice(0, 5)) {
          try {
            const result = await handleInbound(base44, message);
            if (!result.replied && result.conversation_id) {
              const found = await base44.asServiceRole.entities.WhatsAppConversation.filter({ id: result.conversation_id });
              const conv = found?.at(0);
              if (conv && Array.isArray(conv.messages) && conv.messages.length > 0) {
                const updatedMsgs = [...conv.messages];
                updatedMsgs[updatedMsgs.length - 1] = { ...updatedMsgs[updatedMsgs.length - 1], delivery_error: result.detail };
                await base44.asServiceRole.entities.WhatsAppConversation.update(conv.id, { messages: updatedMsgs });
              }
            }
            results.push({ phone: message.phone, ...result });
          } catch (error) {
            results.push({ phone: message.phone, error: error?.message || "falha" });
          }
        }
        return Response.json({ ok: true, processed: results.length, results });
      },
    },
  },
});
