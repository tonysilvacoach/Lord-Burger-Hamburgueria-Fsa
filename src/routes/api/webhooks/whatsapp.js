import { createFileRoute } from "@tanstack/react-router";
import { extractMessages, handleInbound, verifyChallenge, verifyWebhook } from "@/lib/whatsapp.server";

let lastLog = { status: "aguardando_primeira_mensagem" };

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
          return Response.json({
            ok: true,
            dbStatus,
            hasVerifyToken: !!(import.meta.env.VITE_WHATSAPP_VERIFY_TOKEN || import.meta.env.WHATSAPP_VERIFY_TOKEN),
            hasAppSecret: !!(import.meta.env.VITE_WHATSAPP_APP_SECRET || import.meta.env.WHATSAPP_APP_SECRET),
            hasMetaToken: !!(import.meta.env.VITE_META_WHATSAPP_TOKEN || import.meta.env.META_META_WHATSAPP_TOKEN || import.meta.env.META_WHATSAPP_TOKEN),
            lastLog,
          });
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
          lastLog = {
            at: new Date().toISOString(),
            status: "erro_assinatura",
            reason: check.reason,
            hasSigHeader: !!request.headers.get("x-hub-signature-256"),
          };
          return Response.json({ ok: false, error: check.reason }, { status: check.status });
        }

        let payload = {};
        try {
          payload = JSON.parse(rawBody || "{}");
        } catch {
          lastLog = { at: new Date().toISOString(), status: "json_invalido" };
          return Response.json({ ok: false, error: "JSON invalido." }, { status: 400 });
        }

        const messages = extractMessages(payload);
        if (!messages.length) {
          lastLog = { at: new Date().toISOString(), status: "evento_sem_texto", keys: Object.keys(payload) };
          return Response.json({ ok: true, processed: 0 });
        }

        const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
        const results = [];
        for (const message of messages.slice(0, 5)) {
          try {
            const result = await handleInbound(base44, message);
            results.push({ phone: message.phone, ...result });
          } catch (error) {
            results.push({ phone: message.phone, error: error?.message || "falha ao processar" });
          }
        }

        lastLog = { at: new Date().toISOString(), status: "processado", results };
        return Response.json({ ok: true, processed: results.length, results });
      },
    },
  },
});
