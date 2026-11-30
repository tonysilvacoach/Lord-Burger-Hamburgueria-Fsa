import { createFileRoute } from "@tanstack/react-router";
import { extractMessages, handleInbound, verifyChallenge, verifyWebhook } from "@/lib/whatsapp.server";

export const Route = createFileRoute("/api/webhooks/whatsapp")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("diag") === "1") {
          let dbStatus = "ok";
          try {
            const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
            await base44.asServiceRole.entities.WhatsAppConversation.list("-created_date", 1);
          } catch (err) {
            dbStatus = err?.message || "erro_supabase";
          }
          return Response.json({ ok: true, dbStatus });
        }

        const check = verifyChallenge(url);
        if (!check.ok) return Response.json({ ok: false, error: check.reason }, { status: check.status });
        return new Response(check.challenge, {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      },
      POST: async ({ request, context }) => {
        const rawBody = await request.text();
        const check = await verifyWebhook(request, rawBody);
        if (!check.ok) {
          console.log("WEBHOOK_AUTH_FAIL:", check.reason);
          return Response.json({ ok: false, error: check.reason }, { status: check.status });
        }

        let payload = {};
        try {
          payload = JSON.parse(rawBody || "{}");
        } catch {
          return Response.json({ ok: false, error: "JSON invalido." }, { status: 400 });
        }

        const messages = extractMessages(payload);
        console.log("WEBHOOK_EXTRACTED_COUNT:", messages.length, "KEYS:", Object.keys(payload));
        if (!messages.length) {
          console.log("WEBHOOK_RAW_PREVIEW:", rawBody.slice(0, 400));
          return Response.json({ ok: true, processed: 0 });
        }

        const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
        const results = [];
        for (const message of messages.slice(0, 5)) {
          try {
            const result = await handleInbound(base44, message);
            console.log("WEBHOOK_SUCCESS:", JSON.stringify(result));
            results.push({ phone: message.phone, ...result });
          } catch (error) {
            console.error("WEBHOOK_INBOUND_ERROR:", error?.message || error);
            results.push({ phone: message.phone, error: error?.message || "falha ao processar" });
          }
        }

        return Response.json({ ok: true, processed: results.length, results });
      },
    },
  },
});
