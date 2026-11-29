// Secrets are now read from environment variables instead of the Base44 runtime.
const secrets = {
  get: (name) => (typeof import.meta !== "undefined" && import.meta.env ? import.meta.env[`VITE_${name}`] || import.meta.env[name] : undefined),
};

const MAX_HISTORY = 20;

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

// Aceita o Evolution API (header apikey) e a Meta Cloud API (assinatura X-Hub-Signature-256).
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

// Handshake GET da Meta Cloud API (hub.challenge).
export const verifyChallenge = (url) => {
  const token = secrets.get("WHATSAPP_VERIFY_TOKEN");
  if (!token) return { ok: false, status: 503, reason: "Token de verificação não configurado." };
  const mode = url.searchParams.get("hub.mode");
  const given = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && given === token && challenge) return { ok: true, challenge };
  return { ok: false, status: 403, reason: "Token de verificação inválido." };
};

// Normaliza o payload das duas APIs para uma lista simples de mensagens recebidas.
export const extractMessages = (payload = {}) => {
  const messages = [];

  const evolution = payload?.data;
  if (payload?.event === "messages.upsert" && evolution) {
    const node = Array.isArray(evolution) ? evolution[0] : evolution;
    if (node?.key?.fromMe) return messages;
    const text =
      node?.message?.conversation ||
      node?.message?.extendedTextMessage?.text ||
      node?.message?.imageMessage?.caption ||
      "";
    const phone = normalizePhone(String(node?.key?.remoteJid || "").split("@")[0]);
    if (phone && String(text).trim()) {
      messages.push({
        provider: "evolution",
        phone,
        name: node?.pushName || "",
        text: String(text).trim().slice(0, 1200),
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
        const text = message?.text?.body || message?.button?.text || "";
        const phone = normalizePhone(message?.from || "");
        if (!phone || !String(text).trim()) continue;
        const contact = contacts.find((item) => item?.wa_id === message?.from);
        messages.push({
          provider: "meta",
          phone,
          name: contact?.profile?.name || "",
          text: String(text).trim().slice(0, 1200),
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

const buildReply = async (base44, { config, products, text, history }) => {
  const menu = (products || [])
    .filter(isSellable)
    .slice(0, 40)
    .map((product) => {
      const price = priceLine(product);
      return `- ${product.name}${price ? ` (${price})` : ""}${product.description ? `: ${product.description}` : ""}`;
    })
    .join("\n");

  const historyText = (history || [])
    .slice(-8)
    .map((item) => `${item.from === "cliente" ? "Cliente" : "Atendente"}: ${item.text}`)
    .join("\n");

  const prompt = `Você é ${config.ai_name || "Vick"}, atendente virtual do delivery de ${
    config.store_name || "Lord Burger"
  } em ${config.city || "Formosa"}-${config.state || "GO"}.
Tom de voz: ${config.ai_tone || "amigável e simpático"}.
${config.ai_persona ? `Como você fala: ${config.ai_persona}` : ""}
${config.ai_avoid ? `Evite: ${config.ai_avoid}` : ""}
Instruções do dono da loja: ${config.ai_instructions || "Seja prestativa, objetiva e ajude a fechar o pedido."}
Horário de atendimento: ${config.ai_hours || "consulte a loja"}.
Pedido mínimo: ${config.min_order ? `R$ ${Number(config.min_order).toFixed(2)}` : "sem mínimo"}.
Taxa de entrega: ${config.courier_default_fee ? `R$ ${Number(config.courier_default_fee).toFixed(2)}` : "a combinar"}.

Cardápio real da loja (nome | preço):
${menu || "cardápio indisponível no momento"}

${historyText ? `Conversa até agora:\n${historyText}\n` : ""}Mensagem do cliente: ${text}

Responda em português do Brasil, em no máximo 3 frases curtas, como uma mensagem de WhatsApp. Use no máximo 1 emoji. Cite os preços exatamente como estão no cardápio, nunca invente produtos nem valores. Termine convidando o cliente a fechar o pedido pelo cardápio digital ou WhatsApp. Não use markdown nem listas.`;

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
  return typeof result === "string" ? result.trim() : String(result ?? "").trim();
};

const sendReply = async (message, text) => {
  try {
    const apiUrl = secrets.get("EVOLUTION_API_URL");
    const apiKey = secrets.get("EVOLUTION_API_KEY");
    const instance = secrets.get("EVOLUTION_INSTANCE") || message.instance;

    if (message.provider === "evolution" && apiUrl && apiKey && instance) {
      const response = await fetch(
        `${String(apiUrl).replace(/\/$/, "")}/message/sendText/${encodeURIComponent(instance)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: apiKey },
          body: JSON.stringify({ number: message.phone, text }),
        },
      );
      return { sent: response.ok };
    }

    const metaToken = secrets.get("META_WHATSAPP_TOKEN");
    if (message.provider === "meta" && metaToken && message.phoneNumberId) {
      const response = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(message.phoneNumberId)}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${metaToken}` },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: message.phone,
            type: "text",
            text: { body: text },
          }),
        },
      );
      return { sent: response.ok };
    }
  } catch {
    // sem envio configurado a conversa continua registrada
  }
  return { sent: false };
};

// Registra a mensagem recebida, responde com a Vick e mantém a conversa atualizada.
export const handleInbound = async (base44, message) => {
  const db = base44.asServiceRole;
  const [configs, products] = await Promise.all([
    db.entities.StoreConfig.list("-created_date", 1),
    db.entities.Product.list("name", 200),
  ]);
  const config = configs?.[0] || {};
  const now = new Date().toISOString();

  const existing =
    (await db.entities.WhatsAppConversation.filter({ customer_phone: message.phone }))[0] || null;
  const history = Array.isArray(existing?.messages) ? existing.messages.slice(-MAX_HISTORY) : [];

  let reply = "";
  try {
    reply = await buildReply(base44, { config, products, text: message.text, history });
  } catch {
    reply = "";
  }

  const messages = [
    ...history,
    { from: "cliente", text: message.text, at: now },
    ...(reply ? [{ from: "vick", text: reply, at: new Date().toISOString() }] : []),
  ].slice(-MAX_HISTORY);

  const funnelStatus =
    existing?.funnel_status === "convertido"
      ? "convertido"
      : reply
        ? "em_atendimento"
        : existing?.funnel_status || "novo_lead";

  const payload = {
    restaurant_id: config.id || "",
    customer_phone: message.phone,
    customer_name: message.name || existing?.customer_name || "",
    funnel_status: funnelStatus,
    last_message: reply || message.text,
    messages,
    updated_at: now,
  };

  const conversation = existing
    ? await db.entities.WhatsAppConversation.update(existing.id, payload)
    : await db.entities.WhatsAppConversation.create(payload);

  const delivery = reply ? await sendReply(message, reply) : { sent: false };

  return { conversation_id: conversation.id, reply, replied: delivery.sent };
};