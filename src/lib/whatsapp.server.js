const secrets = {
  get: (name) => {
    if (typeof import.meta !== "undefined" && import.meta.env) {
      const val = import.meta.env[`VITE_${name}`] || import.meta.env[name];
      if (val) return val;
    }
    if (typeof process !== "undefined" && process.env) {
      return process.env[`VITE_${name}`] || process.env[name];
    }
    return undefined;
  },
};

const MAX_HISTORY = 30;

export const normalizePhone = (raw = "") => {
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length <= 11 && !digits.startsWith("55")) return `55${digits}`;
  return digits;
};

const toHex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");

export const sha256Hex = async (value) =>
  toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value))));

const hmacHex = async (key, message) => {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message)));
};

const safeEqual = (a = "", b = "") => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
};

export const verifyWebhook = async (request, rawBody) => {
  const shared = secrets.get("WHATSAPP_WEBHOOK_SECRET");
  const appSecret = secrets.get("WHATSAPP_APP_SECRET");

  if (!shared && !appSecret) {
    return { ok: false, status: 503, reason: "Configure o segredo do webhook para ativar o recebimento." };
  }

  const headerKey = request.headers.get("apikey") || request.headers.get("x-webhook-secret") || "";
  if (shared && headerKey && safeEqual(headerKey, shared)) return { ok: true };

  const signature = request.headers.get("x-hub-signature-256") || "";
  if (appSecret && signature) {
    const expected = `sha256=${await hmacHex(appSecret, rawBody)}`;
    if (safeEqual(expected, signature)) return { ok: true };
  }

  return { ok: false, status: 401, reason: "Assinatura do webhook inválida." };
};

export const verifyChallenge = (url) => {
  const token = secrets.get("WHATSAPP_VERIFY_TOKEN");
  if (!token) return { ok: false, status: 503, reason: "Token de verificação não configurado." };
  const mode = url.searchParams.get("hub.mode");
  const given = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && given === token && challenge) return { ok: true, challenge };
  return { ok: false, status: 403, reason: "Token de verificação inválido." };
};

// Extrai texto e também localização GPS enviada pelo cliente na Evolution API ou Meta Cloud API
export const extractMessages = (payload = {}) => {
  const messages = [];

  const evolution = payload?.data;
  if (payload?.event === "messages.upsert" && evolution) {
    const node = Array.isArray(evolution) ? evolution.at(0) : evolution;
    if (node?.key?.fromMe) return messages;
    const loc = node?.message?.locationMessage;
    const locText = loc
      ? `[Cliente enviou localização GPS: lat ${loc.degreesLatitude}, lng ${loc.degreesLongitude}${loc.address ? ` - ${loc.address}` : ""}]`
      : "";
    const text =
      node?.message?.conversation ||
      node?.message?.extendedTextMessage?.text ||
      node?.message?.imageMessage?.caption ||
      locText ||
      "";
    const phone = normalizePhone(String(node?.key?.remoteJid || "").split("@").at(0));
    if (phone && String(text).trim()) {
      messages.push({
        provider: "evolution",
        phone,
        name: node?.pushName || "",
        text: String(text).trim().slice(0, 1500),
        instance: payload?.instance || "",
      });
    }
    return messages;
  }

  for (const entry of payload?.entry || []) {
    for (const change of entry?.changes || []) {
      const value = change?.value || {};
      const contacts = value?.contacts || [];
      for (const message of value?.messages || []) {
        const loc = message?.location;
        const locText = loc
          ? `[Cliente enviou localização GPS: lat ${loc.latitude}, lng ${loc.longitude}${loc.address ? ` - ${loc.address}` : ""}]`
          : "";
        const text = message?.text?.body || message?.button?.text || message?.interactive?.button_reply?.title || locText || "";
        const phone = normalizePhone(message?.from || "");
        if (!phone || !String(text).trim()) continue;
        const contact = contacts.find((item) => item?.wa_id === message?.from);
        messages.push({
          provider: "meta",
          phone,
          name: contact?.profile?.name || "",
          text: String(text).trim().slice(0, 1500),
          phoneNumberId: value?.metadata?.phone_number_id || "",
        });
      }
    }
  }

  return messages;
};

const isSellable = (product) =>
  product.available !== false && product.status !== "pausado" && product.status !== "esgotado";

const priceLine = (product) => {
  const promo = Number(product.promo_price || 0);
  const price = Number(product.price || 0);
  if (promo > 0 && price > 0 && promo < price) return `de R$ ${price.toFixed(2)} por R$ ${promo.toFixed(2)}`;
  if (promo > 0) return `R$ ${promo.toFixed(2)}`;
  return price > 0 ? `R$ ${price.toFixed(2)}` : "";
};

const shuffleArray = (items, seedSource = "") => {
  const copy = [...items];
  let seed = 0;
  for (let i = 0; i < seedSource.length; i++) {
    seed = (seed * 31 + seedSource.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
};

const buildReply = async (base44, { config, products, text, history, customerName, customerPhone }) => {
  const sellable = (products || []).filter(isSellable).slice(0, 120);
  const shuffled = shuffleArray(sellable, `${customerPhone}-${(history || []).length}`);

  const menu = shuffled
    .map((product) => {
      const price = priceLine(product);
      const cat = product.category ? `[${product.category}] ` : "";
      return `- ${cat}${product.name}${price ? ` (${price})` : ""}${product.description ? `: ${product.description}` : ""}`;
    })
    .join("\n");

  const historyText = (history || [])
    .slice(-24)
    .map((item) => `${item.from === "cliente" ? "Cliente" : "Vick"}: ${item.text}`)
    .join("\n");

  const aiName = config.ai_name || "Vick";
  const storeName = config.store_name || "Lord Burger";

  const prompt = `Você é ${aiName}, atendente humana especialista do delivery da hamburgueria artesanal ${storeName} em ${config.city || "Formosa"}-${config.state || "GO"}.
Nome do cliente no WhatsApp: ${customerName || "Cliente"}.
Tom de voz: ${config.ai_tone || "simpática, natural, acolhedora e vendedora consultiva"}.
${config.ai_persona ? `Estilo de fala: ${config.ai_persona}` : ""}
${config.ai_avoid ? `Evite estritamente: ${config.ai_avoid}` : ""}
Instruções da loja: ${config.ai_instructions || "Atenda como uma humana real, ajude a escolher e feche o pedido completo passo a passo."}
Horário de funcionamento: ${config.ai_hours || "consulte a loja"}.
Pedido mínimo: ${config.min_order ? `R$ ${Number(config.min_order).toFixed(2)}` : "sem mínimo"}.
Taxa de entrega padrão: ${config.courier_default_fee ? `R$ ${Number(config.courier_default_fee).toFixed(2)}` : "a confirmar conforme bairro"}.

CARDÁPIO REAL ATUALIZADO (use SOMENTE produtos e preços exatos desta lista; NUNCA invente itens ou valores):
${menu || "cardápio indisponível no momento"}

REGRAS DE OURO DE ATENDIMENTO HUMANO NO WHATSAPP:
1. UMA ETAPA POR VEZ: Nunca despeje várias perguntas na mesma mensagem. Avance passo a passo como uma atendente real em 2 a 4 linhas curtas (sem markdown pesado e usando no máximo 1 emoji sutil).
2. VARIAÇÃO INTELIGENTE DE PRODUTOS (PROIBIDO REPETIR):
   - Leia todo o histórico abaixo: NUNCA repita o mesmo acompanhamento, bebida ou lanche já oferecido antes nesta conversa!
   - Varie as sugestões combinando diferentes itens do cardápio (porções variadas, batatas especiais, refrigerantes lata/2L, sucos, adicionais ou combos). Se o cliente recusar adicional, respeite imediatamente sem insistir.
3. ROTEIRO COMPLETO DE FECHAMENTO (verifique no histórico em qual passo o cliente já está para não repetir perguntas):
   - Passo 1 (Escolha): Ajude a escolher o(s) lanche(s) ou tire dúvidas de ingredientes e valores exatos.
   - Passo 2 (Observações): Confirme se deseja retirar algum ingrediente ou pôr alguma observação no lanche.
   - Passo 3 (Bebida / Acompanhamento): Se ainda não pediu bebida ou acompanhamento, pergunte naturalmente se quer um refrigerante/suco gelado ou porção do cardápio para combinar.
   - Passo 4 (Entrega/Retirada e Localização): Pergunte se será Entrega ou Retirada. Se for Entrega, peça o endereço completo (Rua, Número, Bairro, Referência) e avise que ele também pode enviar a localização atual pelo WhatsApp!
   - Passo 5 (Pagamento e Troco): Pergunte a forma de pagamento (Pix, Cartão na entrega ou Dinheiro — se Dinheiro, pergunte se precisa de troco e para quanto).
   - Passo 6 (Resumo e Soma Exata): Quando tiver itens + endereço/retirada + pagamento, some os valores exatamente (incluindo a taxa de entrega se for delivery), envie o resumo claro do pedido e pergunte se pode mandar preparar na chapa!

${historyText ? `HISTÓRICO DA CONVERSA ATÉ AGORA:\n${historyText}\n` : ""}MENSAGEM ATUAL DO CLIENTE: ${text}

Responda agora como ${aiName}:`;

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
  return typeof result === "string" ? result.trim() : String(result ?? "").trim();
};

const sendReply = async (message, text) => {
  try {
    const apiUrl = secrets.get("EVOLUTION_API_URL");
