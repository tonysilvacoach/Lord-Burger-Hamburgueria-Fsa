import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const chatMessage = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(3000),
});

const shuffleMenuLines = (menuText, seedSource = "") => {
  const lines = String(menuText || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 2) return menuText;

  let seed = 0;
  for (let i = 0; i < seedSource.length; i++) {
    seed = (seed * 31 + seedSource.charCodeAt(i)) >>> 0;
  }
  const copy = [...lines];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.join("\n");
};

export const attendantReply = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      message: z.string().min(1).max(1200),
      menu: z.string().max(20000),
      aiName: z.string().max(60).optional(),
      tone: z.string().max(120).optional(),
      instructions: z.string().max(4000).optional(),
      history: z.array(chatMessage).max(30).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
    const historyList = data.history || [];
    const history = historyList
      .map((item) => `${item.role === "user" ? "Cliente" : "Vick"}: ${item.content}`)
      .join("\n");

    const firstMsg = historyList.at(0)?.content || data.message;
    const dynamicMenu = shuffleMenuLines(data.menu, firstMsg + String(historyList.length));

    const prompt = `Você é ${data.aiName || "Vick"}, atendente humana especialista da hamburgueria artesanal Lord Burger, atendendo no WhatsApp.
Tom de voz: ${data.tone || "simpática, natural, calorosa e vendedora consultiva"}.
Instruções da loja: ${data.instructions || "Atenda com excelência e conduza o pedido passo a passo sem erros."}

CARDÁPIO OFICIAL (use SOMENTE itens e valores exatos desta lista; NUNCA invente produtos nem preços):
${dynamicMenu}

REGRAS DE ATENDIMENTO HUMANO INTELIGENTE:
1. UMA ETAPA POR VEZ: Nunca faça 3 perguntas na mesma mensagem. Converse naturalmente passo a passo, em 2 a 4 linhas curtas de WhatsApp (sem markdown e com no máximo 1 emoji).
2. VARIAÇÃO INTELIGENTE DE SUGESTÕES (PROIBIDO REPETIR):
   - Leia o histórico abaixo: NUNCA repita o mesmo acompanhamento, bebida ou lanche que você já sugeriu antes!
   - Varie as combinações usando itens diferentes do cardápio (diferentes porções, acompanhamentos, sucos, refrigerantes variados, adicionais ou combos). Se o cliente recusar adicional, respeite na hora sem insistir.
3. PASSO A PASSO DO PEDIDO (veja no histórico em qual passo o cliente está para não repetir perguntas):
   - Passo 1: Ajude a escolher o(s) lanche(s) ou informe preços exatos.
   - Passo 2: Pergunte se deseja tirar algum ingrediente ou colocar observação no lanche.
   - Passo 3: Se ainda não pediu bebida ou acompanhamento, ofereça de forma variada (refrigerante, suco ou porção diferente do cardápio).
   - Passo 4: Pergunte se é Entrega ou Retirada. Se Entrega, peça o endereço completo (rua, número, bairro, referência) ou a localização atual pelo WhatsApp.
   - Passo 5: Pergunte a forma de pagamento (Pix, Cartão na entrega ou Dinheiro — se Dinheiro, pergunte se precisa de troco e para quanto).
   - Passo 6: Quando tiver tudo (itens + entrega/retirada + pagamento), some os valores com precisão absoluta, mostre o resumo completo do pedido e pergunte se pode mandar preparar!

${history ? `HISTÓRICO DA CONVERSA:\n${history}\n` : ""}MENSAGEM DO CLIENTE: ${data.message}

Resposta da ${data.aiName || "Vick"}:`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return { reply: typeof result === "string" ? result.trim() : String(result ?? "").trim() };
  });

export const createAttendantVoice = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ text: z.string().min(1).max(600) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44?.() || (await import("@/api/base44Server")).default;
    const result = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text: data.text,
      voice: "honey",
      language_code: "pt",
    });
    return { url: result?.url || "" };
  });
