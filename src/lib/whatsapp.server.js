export const gatewayModel = () => {
  throw new Error("AI gateway not configured.");
};

const secrets = {
  get: (n) => {
    const v = "VITE_" + n;
    if (typeof import.meta !== "undefined" && import.meta.env) return import.meta.env[v] || import.meta.env[n];
    if (typeof process !== "undefined" && process.env) return process.env[v] || process.env[n];
    return undefined;
  },
};

const MAX_HISTORY = 30;

export const normalizePhone = (raw = "") => {
  const d = String(raw).replace(/\D/g, "");
  return !d ? "" : d.length <= 11 && !d.startsWith("55") ? "55" + d : d;
};

const toHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

export const sha256Hex = async (v) =>
  toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(v))));

const hmacHex = async (k, m) => {
  const e = new TextEncoder();
  const ck = await crypto.subtle.importKey("raw", e.encode(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", ck, e.encode(m)));
};

const safeEqual = (a = "", b = "") => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};

export const verifyWebhook = async (req, rawBody) => {
  const shared = secrets.get("WHATSAPP_WEBHOOK_SECRET");
  const appSecret = secrets.get("WHATSAPP_APP_SECRET");
  if (!shared && !appSecret) return { ok: false, status: 503, reason: "Segredo ausente." };
  const hk = req.headers.get("apikey") || req.headers.get("x-webhook-secret") || "";
  if (shared && hk && safeEqual(hk, shared)) return { ok: true };
  const sig = req.headers.get("x-hub-signature-256") || "";
  if (appSecret && sig && safeEqual("sha256=" + (await hmacHex(appSecret, rawBody)), sig)) return { ok: true };
  return { ok: false, status: 401, reason: "Assinatura invalida." };
};

export const verifyChallenge = (url) => {
  const token = secrets.get("WHATSAPP_VERIFY_TOKEN");
  if (!token) return { ok: false, status: 503, reason: "Token ausente." };
  const ok = url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === token;
  const ch = url.searchParams.get("hub.challenge");
  return ok && ch ? { ok: true, challenge: ch } : { ok: false, status: 403, reason: "Token invalido." };
};

export const extractMessages = (payload = {}) => {
  const list = [];
  const ev = payload?.data;
  if (payload?.event === "messages.upsert" && ev) {
    const n = Array.isArray(ev) ? ev.at(0) : ev;
    if (n?.key?.fromMe) return list;
    const loc = n?.message?.locationMessage;
    const lt = loc ? "[GPS: " + loc.degreesLatitude + "," + loc.degreesLongitude + "]" : "";
    const txt = n?.message?.conversation || n?.message?.extendedTextMessage?.text || n?.message?.imageMessage?.caption || lt || "";
    const ph = normalizePhone(String(n?.key?.remoteJid || "").split("@").at(0));
    if (ph && String(txt).trim()) {
      list.push({
        provider: "evolution",
        phone: ph,
        rawFrom: ph,
        name: n?.pushName || "",
        text: String(txt).trim().slice(0, 1500),
        instance: payload?.instance || "",
      });
    }
    return list;
  }
  for (const entry of payload?.entry || []) {
    for (const ch of entry?.changes || []) {
      const val = ch?.value || {};
      for (const m of val?.messages || []) {
        const loc = m?.location;
        const lt = loc ? "[GPS: " + loc.latitude + "," + loc.longitude + "]" : "";
        const txt = m?.text?.body || m?.button?.text || m?.interactive?.button_reply?.title || lt || "";
        const rawFrom = String(m?.from || "").replace(/\D/g, "");
        const ph = normalizePhone(rawFrom);
        if (!ph || !String(txt).trim()) continue;
        const c = (val?.contacts || []).find((x) => x?.wa_id === m?.from);
        const waId = String(c?.wa_id || rawFrom).replace(/\D/g, "");
        list.push({
          provider: "meta",
          phone: ph,
          rawFrom: waId || ph,
          name: c?.profile?.name || "",
          text: String(txt).trim().slice(0, 1500),
          phoneNumberId: val?.metadata?.phone_number_id || "",
        });
      }
    }
  }
  return list;
};

const shuffle = (arr, key = "") => {
  const a = [...arr];
  let s = 0;
  for (let i = 0; i < key.length; i++) s = (s * 31 + key.charCodeAt(i)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
};

const buildReply = async (base44, { config, products, text, history, customerName, customerPhone }) => {
  const valid = (products || [])
    .filter((p) => p.available !== false && p.status !== "pausado" && p.status !== "esgotado")
    .slice(0, 120);
  const menu = shuffle(valid, customerPhone + "-" + (history || []).length)
    .map((p) => {
      const pr = Number(p.promo_price || 0) > 0 ? Number(p.promo_price).toFixed(2) : Number(p.price || 0).toFixed(2);
      return "- " + p.name + " (R$ " + pr + ")" + (p.description ? ": " + p.description : "");
    })
    .join("\n");
  const hist = (history || [])
    .slice(-24)
    .map((h) => (h.from === "cliente" ? "Cliente: " : "Vick: ") + h.text)
    .join("\n");
  const ai = config.ai_name || "Vick";
  const prompt = [
    "Voce e " + ai + ", atendente humana do delivery " + (config.store_name || "Lord Burger") + " em Formosa-GO.",
    "Cliente: " + (customerName || "Cliente") + ". Tom: " + (config.ai_tone || "simpatica e vendedora consultiva") + ".",
    config.ai_instructions ? "Instrucoes: " + config.ai_instructions : "",
    "Taxa padrao: " + (config.courier_default_fee ? "R$ " + Number(config.courier_default_fee).toFixed(2) : "a confirmar") + ".",
    "CARDAPIO OFICIAL (use somente estes itens e valores):\n" + (menu || "indisponivel"),
    "REGRAS: 1) Faca UMA pergunta por vez em 2 a 4 linhas curtas (sem markdown, max 1 emoji). 2) Varie sugestoes sem repetir itens ja oferecidos no historico. 3) Siga a ordem: escolha do lanche -> observacoes -> bebida ou porcao variada -> entrega ou retirada (peca endereco ou GPS) -> pagamento (Pix, Cartao ou Dinheiro e troco) -> resumo com soma exata.",
    hist ? "HISTORICO:\n" + hist : "",
    "MENSAGEM DO CLIENTE: " + text,
  ]
    .filter(Boolean)
    .join("\n\n");
  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
  return typeof res === "string" ? res.trim() : String(res ?? "").trim();
};

const sendReply = async (msg, text) => {
  let lastErr = "sem_credenciais";
  try {
    const u = secrets.get("EVOLUTION_API_URL");
    const k = secrets.get("EVOLUTION_API_KEY");
    const inst = secrets.get("EVOLUTION_INSTANCE") || msg.instance;
    if (msg.provider === "evolution" && u && k && inst) {
      const r = await fetch(
        String(u).replace(/\/$/, "") + "/message/sendText/" + encodeURIComponent(inst),
        {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: k },
          body: JSON.stringify({ number: msg.phone, text }),
        }
      );
      return { sent: r.ok, detail: r.ok ? "ok" : "evo_" + r.status };
    }

    const mt = secrets.get("META_WHATSAPP_TOKEN");
    if (msg.provider === "meta" && mt && msg.phoneNumberId) {
      const endpoint = `https://graph.facebook.com/v21.0/${encodeURIComponent(msg.phoneNumberId)}/messages`;
      const candidates = new Set();

      if (msg.rawFrom) candidates.add(msg.rawFrom);
      if (msg.phone) candidates.add(msg.phone);

      const baseNum = msg.rawFrom || msg.phone || "";
      if (baseNum.startsWith("55") && baseNum.length === 12) {
        candidates.add(baseNum.slice(0, 4) + "9" + baseNum.slice(4));
      }
      if (baseNum.startsWith("55") && baseNum.length === 13 && baseNum.charAt(4) === "9") {
        candidates.add(baseNum.slice(0, 4) + baseNum.slice(5));
      }

      for (const toPhone of candidates) {
        if (!toPhone) continue;
        const r = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + mt,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: toPhone,
            type: "text",
            text: { body: text },
          }),
        });
        if (r.ok) return { sent: true, detail: "ok_" + toPhone };
        const errBody = (await r.text()).slice(0, 250);
        lastErr = `meta_${r.status}_${toPhone}_${errBody}`;
      }
    }
  } catch (e) {
    lastErr = e?.message || "excecao";
  }
  return { sent: false, detail: lastErr };
};

export const handleInbound = async (base44, message) => {
  const db = base44.asServiceRole;
  const [configs, products] = await Promise.all([
    db.entities.StoreConfig.list("-created_date", 1),
    db.entities.Product.list("name", 200),
  ]);
  const config = configs?.at(0) || {};
  const now = new Date().toISOString();
  const found = await db.entities.WhatsAppConversation.filter({ customer_phone: message.phone });
  const existing = found?.at(0) || null;
  const history = Array.isArray(existing?.messages) ? existing.messages.slice(-MAX_HISTORY) : [];
  let reply = "";
  try {
    reply = await buildReply(base44, {
      config,
      products,
      text: message.text,
      history,
      customerName: message.name || existing?.customer_name || "",
      customerPhone: message.phone,
    });
  } catch (_) {}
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
  const conv = existing
    ? await db.entities.WhatsAppConversation.update(existing.id, payload)
    : await db.entities.WhatsAppConversation.create(payload);
  const delivery = reply ? await sendReply(message, reply) : { sent: false, detail: "sem_resposta_ia" };
  return { conversation_id: conv.id, reply, replied: delivery.sent, detail: delivery.detail };
};