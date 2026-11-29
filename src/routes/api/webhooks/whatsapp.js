import { createFileRoute } from "@tanstack/react-router";
import { extractMessages, handleInbound, verifyChallenge, verifyWebhook } from "@/lib/whatsapp.server";

// Webhook único do WhatsApp: recebe Evolution API e Meta Cloud API.
// Responde 200 rápido e registra a conversa da Vick em WhatsAppConversation.
export const Route = createFileRoute("/api/webhooks/whatsapp")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const check = verifyChallenge(new URL(request.url));
        if (!check.ok) return Response.json({ ok: false, error: check.reason }, { status: check.status });
        return new Response(check.challenge, {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      },
      POST: async ({ request, context }) => {
        const rawBody = await request.text();
        const check = await verifyWebhook(request, rawBody);
        if (!check.ok) return Response.json({ ok: false, error: check.reason }, { status: check.status });

        let payload = {};
        try {
          payload = JSON.parse(rawBody || "{}");
        } catch {
          return Response.json({ ok: false, error: "JSON inválido." }, { status: 400 });
        }

        const messages = extractMessages(payload);
        if (!messages.length) return Response.json({ ok: true, processed: 0 });

        const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
        const results = [];
        for (const message of messages.slice(0, 5)) {
          try {
            const result = await handleInbound(base44, message);
            results.push({ phone: message.phone, ...result });
          } catch (error) {
            results.push({ phone: message.phone, error: error?.message || "falha ao processar" });
          }
        }

        return Response.json({ ok: true, processed: results.length, results });
      },
    },
  },
});