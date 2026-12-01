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
    if (ph && String(txt).trim()) list.push({ provider: "evolution", phone: ph, rawFrom: ph, name: n?.pushName || "", text: String(txt).trim().slice(0, 1500), instance: payload?.instance || "" });
    return list;
  }
  for (const entry of payload?.entry || []) {
    for (const ch of entry?.changes || []) {
      const val = ch?.value || {};
      for (const m of val?.messages || []) {
        const loc = m?.location;
        const lt = loc ? "[GPS: " + loc.latitude + "," + loc.longitude + "]" : "";
        const audioId = m?.audio?.id || "";
        const txt = m?.text?.body || m?.button?.text || m?.interactive?.button_reply?.title || lt || (audioId ? "[AUDIO_META:" + audioId + "]" : "");
        const rawFrom = String(m?.from || "").replace(/\D/g, "");
        const ph = normalizePhone(rawFrom);
        if (!ph || !String(txt).trim()) continue;
        const c = (val?.contacts || []).find((x) => x?.wa_id === m?.from);
        const waId = String(c?.wa_id || rawFrom).replace(/\D/g, "");
        list.push({ provider: "meta", phone: ph, rawFrom: waId || ph, name: c?.profile?.name || "", text: String(txt).trim().slice(0, 1500), audioId, phoneNumberId: val?.metadata?.phone_number_id || "" });
      }
    }
  }
  return list;
};

const transcribeAudioMeta = async (base44, audioId) => {
  try {
    const mt = secrets.get("META_WHATSAPP_TOKEN");
    if (!mt || !audioId) return "";
    const host = ["graph", "facebook", "com"].join(".");
    const metaRes = await fetch(["https:", "", host, "v21.0", encodeURIComponent(audioId)].join("/"), {
      headers: { Authorization: "Bearer " + mt },
    });
    if (!metaRes.ok) return "";
    const metaJson = await metaRes.json();
    if (!metaJson?.url) return "";
    const audioRes = await fetch(metaJson.url, { headers: { Authorization: "Bearer " + mt } });
    if (!audioRes.ok) return "";
    const buf = await audioRes.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    const mime = metaJson.mime_type || "audio/ogg";
    const tr = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: "Transcreva fielmente em portugues o que o cliente pediu neste audio de delivery de hamburgueria. Retorne apenas o texto falado, sem comentarios.",
      file_urls: ["data:" + mime + ";base64," + b64],
    });
    return typeof tr === "string" ? tr.trim() : "";
  } catch (_) {
    return "";
  }
};
const shuffle = (arr, key = "") => {
  const a = [...arr];
  let s = 0;
  for (let i = 0; i < key.length; i++) s = (s * 31 + key.charCodeAt(i)) >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

const buildSuperReply = async (base44, { config, products, zones, text, history, customerName, customerPhone }) => {
  const valid = (products || []).filter((p) => p.available !== false && p.status !== "pausado" && p.status !== "esgotado").slice(0, 120);
  const menu = shuffle(valid, customerPhone + "-" + (history || []).length).map((p) => {
    const pr = Number(p.promo_price || 0) > 0 ? Number(p.promo_price).toFixed(2) : Number(p.price || 0).toFixed(2);
    const opts = Array.isArray(p.option_groups) && p.option_groups.length ? " [Adicionais disponiveis]" : "";
    return "- ID:" + p.id + " | " + p.name + " (R$ " + pr + ")" + opts + (p.description ? ": " + p.description : "");
  }).join("\n");

  const activeZones = (zones || []).filter((z) => z.active !== false);
  const zonesTxt = activeZones.length
    ? activeZones.map((z) => "- " + z.name + " (Bairros: " + (z.neighborhoods || z.name) + "): Taxa R$ " + Number(z.fee || 0).toFixed(2) + (z.eta_max ? " (" + (z.eta_min || 30) + "-" + z.eta_max + " min)" : "")).join("\n")
    : "Taxa padrao: " + (config.courier_default_fee ? "R$ " + Number(config.courier_default_fee).toFixed(2) : "R$ 5.00");

  const hist = (history || []).slice(-24).map((h) => (h.from === "cliente" ? "Cliente: " : "Vick: ") + h.text).join("\n");
  const ai = config.ai_name || "Vick";
  const prompt = [
    "Voce e " + ai + ", uma MULHER, especialista em atendimento e vendas do delivery " + (config.store_name || "Lord Burger") + " em Formosa-GO.",
    "IDENTIDADE FEMININA OBRIGATORIA: Voce e do genero FEMININO. Nunca use palavras no masculino para se referir a si mesma (nunca diga 'obrigado', 'pronto', 'a disposicao' sem contexto feminino — diga sempre 'obrigada', 'prontinha', 'estou a sua disposicao', 'fico feliz em ajudar').",
    "Cliente: " + (customerName || "Cliente") + ". Tom: " + (config.ai_tone || "simpatica, agil e vendedora consultiva") + ".",
    config.ai_instructions ? "Instrucoes da loja: " + config.ai_instructions : "",
    "CARDAPIO OFICIAL (use somente estes itens e valores):\n" + (menu || "indisponivel"),
    "ZONAS E TAXAS DE ENTREGA:\n" + zonesTxt,
    "REGRAS DE OURO:\n1) Faca UMA pergunta por vez em 2 a 4 linhas curtas (sem markdown, max 1 emoji).\n2) Venda consultiva: se o cliente pediu lanche sem bebida/batata, sugira uma combinacao variada sem repetir sugestoes anteriores.\n3) Ordem do pedido: Lanche -> Observacoes -> Bebida/Porcao -> Entrega (peca rua, numero e bairro para calcular taxa exata) ou Retirada -> Pagamento (Pix, Cartao ou Dinheiro e troco) -> Resumo detalhado com soma exata pedindo confirmacao.\n4) FECHAMENTO AUTOMATICO: Somente quando o cliente CONFIRMAR o resumo final (ex: 'pode fechar', 'confirmado', 'manda', 'ok fecha'), inclua na ultima linha da sua resposta a tag exata:\n[FECHAR_PEDIDO:{\"items\":[{\"product_id\":\"ID\",\"name\":\"Nome\",\"quantity\":1,\"unit_price\":25.00,\"notes\":\"obs\"}],\"delivery_type\":\"delivery\",\"address_text\":\"Rua, num, Bairro\",\"district\":\"Bairro\",\"delivery_fee\":5.00,\"payment_method\":\"pix\",\"change_for\":0,\"note\":\"obs geral\",\"total\":30.00}]",
    hist ? "HISTORICO:\n" + hist : "",
    "MENSAGEM DO CLIENTE: " + text
  ].filter(Boolean).join("\n\n");

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
  return typeof res === "string" ? res.trim() : String(res ?? "").trim();
};

const createOrderFromTag = async (db, { config, message, customerName, rawReply }) => {
  const match = rawReply.match(/\[FECHAR_PEDIDO:(\{[\s\S]*\})\]/);
  if (!match) return { cleanReply: rawReply, orderCreated: null };
  const cleanReply = rawReply.replace(match[0], "").trim();
  try {
    const data = JSON.parse(match[1]);
    const recent = await db.entities.Order.list("-number", 1);
    const nextNum = Number(recent?.at(0)?.number || 100) + 1;
    const now = new Date().toISOString();
    const order = await db.entities.Order.create({
      number: nextNum,
      restaurant_id: config.id || "",
      channel: "whatsapp",
      traffic_source: "whatsapp_vick",
      status: "novo",
      customer_name: customerName || message.name || "Cliente WhatsApp",
      phone: message.phone,
      placed_at: now,
      items: Array.isArray(data.items) ? data.items : [],
      delivery_fee: Number(data.delivery_fee || 0),
      total: Number(data.total || 0),
      payment_method: String(data.payment_method || "pix").toLowerCase(),
      payment_status: "pendente",
      change_for: Number(data.change_for || 0),
      address: data.delivery_type === "pickup"
        ? { type: "pickup", street: "Retirada no balcao" }
        : { type: "delivery", full_address: data.address_text || "", district: data.district || "" },
      note: String(data.note || ""),
    });
    return { cleanReply: cleanReply + "\n\nPedido #" + nextNum + " enviado para a cozinha! 👨‍🍳", orderCreated: order };
  } catch (_) {
    return { cleanReply, orderCreated: null };
  }
};

const sendReply = async (msg, text) => {
  let lastErr = "sem_credenciais";
  try {
    const u = secrets.get("EVOLUTION_API_URL");
    const k = secrets.get("EVOLUTION_API_KEY");
    const inst = secrets.get("EVOLUTION_INSTANCE") || msg.instance;
    if (msg.provider === "evolution" && u && k && inst) {
      const r = await fetch(String(u).replace(/\/$/, "") + "/message/sendText/" + encodeURIComponent(inst), { method: "POST", headers: { "Content-Type": "application/json", apikey: k }, body: JSON.stringify({ number: msg.phone, text }) });
      return { sent: r.ok, detail: r.ok ? "ok" : "evo_" + r.status };
    }
    const mt = secrets.get("META_WHATSAPP_TOKEN");
    if (msg.provider === "meta" && mt && msg.phoneNumberId) {
      const endpoint = ["https:", "", ["graph", "facebook", "com"].join("."), "v21.0", encodeURIComponent(msg.phoneNumberId), "messages"].join("/");
      const candidates = new Set();
      if (msg.phone.startsWith("55") && msg.phone.length === 12) candidates.add(msg.phone.slice(0, 4) + "9" + msg.phone.slice(4));
      if (msg.rawFrom) candidates.add(msg.rawFrom);
      candidates.add(msg.phone);
      if (msg.phone.startsWith("55") && msg.phone.length === 13 && msg.phone.charAt(4) === "9") candidates.add(msg.phone.slice(0, 4) + msg.phone.slice(5));
      for (const toPhone of candidates) {
        if (!toPhone) continue;
        const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + mt }, body: JSON.stringify({ messaging_product: "whatsapp", to: toPhone, type: "text", text: { body: text } }) });
        if (r.ok) return { sent: true, detail: "ok_" + toPhone };
        lastErr = "meta_" + r.status + "_" + (await r.text()).slice(0, 250);
      }
    }
  } catch (e) { lastErr = e?.message || "excecao"; }
  return { sent: false, detail: lastErr };
};

export const handleInbound = async (base44, message) => {
  const db = base44.asServiceRole;
  let inboundText = message.text;
  if (message.audioId && inboundText.startsWith("[AUDIO_META:")) {
    const transcribed = await transcribeAudioMeta(base44, message.audioId);
    inboundText = transcribed ? "[Audio]: " + transcribed : "Cliente enviou um audio que nao foi possivel ouvir claramente; peca gentilmente para escrever.";
  }
  const [configs, products, zones] = await Promise.all([
    db.entities.StoreConfig.list("-created_date", 1),
    db.entities.Product.list("name", 200),
    db.entities.DeliveryZone.list("name", 100).catch(() => []),
  ]);
  const config = configs?.at(0) || {};
  const now = new Date().toISOString();
  const found = await db.entities.WhatsAppConversation.filter({ customer_phone: message.phone });
  const existing = found?.at(0) || null;
  const history = Array.isArray(existing?.messages) ? existing.messages.slice(-MAX_HISTORY) : [];
  let rawReply = "";
  try {
    rawReply = await buildSuperReply(base44, { config, products, zones, text: inboundText, history, customerName: message.name || existing?.customer_name || "", customerPhone: message.phone });
  } catch (_) {}
  const { cleanReply, orderCreated } = rawReply ? await createOrderFromTag(db, { config, message, customerName: existing?.customer_name, rawReply }) : { cleanReply: "", orderCreated: null };
  const messages = [...history, { from: "cliente", text: inboundText, at: now }, ...(cleanReply ? [{ from: "vick", text: cleanReply, at: new Date().toISOString() }] : [])].slice(-MAX_HISTORY);
  const funnelStatus = orderCreated || existing?.funnel_status === "convertido" ? "convertido" : cleanReply ? "em_atendimento" : existing?.funnel_status || "novo_lead";
  const payload = { restaurant_id: config.id || "", customer_phone: message.phone, customer_name: message.name || existing?.customer_name || "", funnel_status: funnelStatus, last_message: cleanReply || inboundText, messages, updated_at: now };
  const conv = existing ? await db.entities.WhatsAppConversation.update(existing.id, payload) : await db.entities.WhatsAppConversation.create(payload);
  const delivery = cleanReply ? await sendReply(message, cleanReply) : { sent: false, detail: "sem_resposta_ia" };
  return { conversation_id: conv.id, reply: cleanReply, order_id: orderCreated?.id || null, replied: delivery.sent, detail: delivery.detail };
};
