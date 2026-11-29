import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const chatMessage = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(2000),
});

export const attendantReply = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      message: z.string().min(1).max(600),
      menu: z.string().max(4000),
      aiName: z.string().max(60).optional(),
      tone: z.string().max(80).optional(),
      instructions: z.string().max(1500).optional(),
      history: z.array(chatMessage).max(10).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const history = (data.history || [])
      .map((item) => `${item.role === "user" ? "Cliente" : "Atendente"}: ${item.content}`)
      .join("\n");

    const prompt = `Você é ${data.aiName || "o atendente virtual"} de uma hamburgueria artesanal brasileira, atendendo pelo WhatsApp.
Tom de voz: ${data.tone || "amigável"}.
Instruções do dono da loja: ${data.instructions || "Seja prestativo e objetivo."}

Cardápio disponível (nome | descrição | preço):
${data.menu}

${history ? `Histórico da conversa:\n${history}\n` : ""}Mensagem do cliente: ${data.message}

Responda em português do Brasil, em no máximo 3 frases curtas, como uma mensagem de WhatsApp. Não use markdown nem listas.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { reply: typeof result === "string" ? result : String(result ?? "") };
  });

export const createAttendantVoice = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ text: z.string().min(1).max(400) }))
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const result = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text: data.text,
      voice: "honey",
      language_code: "pt",
    });
    return { url: result?.url || "" };
  });