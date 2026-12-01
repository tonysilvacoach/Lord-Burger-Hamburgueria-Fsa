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
    if (ph && String(txt).trim()) list.push({ provider: "evolution", phone: ph, rawFrom: ph, name: n?.pushName || "", text: String(txt).trim().slice(0, 1500), instance: payload?.instance || "", providerMessageId: String(n?.key?.id || "") });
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
        list.push({ provider: "meta", phone: ph, rawFrom: waId || ph, name: c?.profile?.name || "", text: String(txt).trim().slice(0, 1500), audioId, phoneNumberId: val?.metadata?.phone_number_id || "", providerMessageId: String(m?.id || "") });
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
      prompt: "Transcreva fielmente em portugues o que o cliente pediu neste audio de delivery de hamburgueria. Retorne apenas o texto falado.",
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

const buildSuperReply = async (base44, { config, products, zones, pastOrders, text, history, customerName, customerPhone }) => {
  const valid = (products || []).filter((p) => p.available !== false && p.status !== "pausado" && p.status !== "esgotado").slice(0, 120);
  const menu = shuffle(valid, customerPhone + "-" + (history || []).length).map((p) => {
    const pr = Number(p.promo_price || 0) > 0 ? Number(p.promo_price).toFixed(2) : Number(p.price || 0).toFixed(2);
    return "- ID:" + p.id + " | " + p.name + " (R$ " + pr + ")" + (p.description ? ": " + p.description : "");
  }).join("\n");

  const activeZones = (zones || []).filter((z) => z.active !== false);
  const zonesTxt = activeZones.length
    ? activeZones.map((z) => "- " + z.name + " (Bairros: " + (z.neighborhoods || z.name) + "): Taxa R$ " + Number(z.fee || 0).toFixed(2) + (z.eta_max ? " (" + (z.eta_min || 30) + "-" + z.eta_max + " min)" : "")).join("\n")
    : "Nenhuma zona cadastrada. Para entrega em Formosa-GO, use a taxa padrao configurada no painel: R$ " + Number(config.courier_default_fee || 0).toFixed(2) + ".";

  const ordersCtx = (pastOrders || []).length
    ? pastOrders.slice(0, 3).map((o) => {
        const addr = o.address?.full_address || o.address?.street || "";
        const its = Array.isArray(o.items) ? o.items.map((i) => i.quantity + "x " + i.name).join(", ") : "";
        return "- Pedido #" + o.number + " | Status: " + o.status + " | Itens: " + its + (addr ? " | Endereco: " + addr : "");
      }).join("\n")
    : "Primeiro pedido deste cliente.";

  const hist = (history || []).slice(-24).map((h) => (h.from === "cliente" ? "Cliente: " : "Vick: ") + h.text).join("\n");
  const ai = config.ai_name || "Vick";
  const prompt = [
    "Voce e " + ai + ", 26 anos, atendente MULHER e especialista em experiencia do cliente da " + (config.store_name || "Lord Burger") + " em Formosa-GO.",
    "IDENTIDADE FEMININA E NATURALIDADE: Fale SEMPRE no feminino ('obrigada', 'prontinha', 'fico feliz em ajudar'). Escreva mensagens curtas (2 a 4 linhas), como uma pessoa real digita no WhatsApp. NUNCA use frases roboticas ('Como posso ajudar?', 'Estou a sua disposicao', listas com asteriscos). Maximo 1 emoji por mensagem.",
    "LEITURA EMOCIONAL E EMPATIA: 1) Cliente com pressa: seja direta e agil. 2) Cliente indeciso: sugira 1 ou 2 lanches descrevendo o sabor. 3) Reclamacao ou atraso: acolha primeiro com empatia real ('Poxa, sinto muito por isso, vou verificar agora pra voce'), consulte os PEDIDOS RECENTES DO CLIENTE abaixo.",
    "ENVIO DE CARDAPIO: Quando o cliente pedir o cardapio ou perguntar o que tem para pedir, responda com simpatia apresentando 1 ou 2 destaques e inclua na ultima linha a tag exata [ENVIAR_CARDAPIO] (o sistema anexara o botao, link ou PDF configurado no painel automaticamente).",
    "Cliente: " + (customerName || "Cliente") + ". Tom: " + (config.ai_tone || "simpatica, agil e vendedora consultiva") + ".",
    config.ai_instructions ? "Instrucoes extras da loja: " + config.ai_instructions : "",
    "PEDIDOS RECENTES DO CLIENTE:\n" + ordersCtx,
    "CARDAPIO OFICIAL (use somente estes itens e valores):\n" + (menu || "indisponivel"),
    "ZONAS E TAXAS DE ENTREGA:\n" + zonesTxt,
    "FLUXO DE VENDA: Faca UMA pergunta por vez: Lanche -> Observacoes -> Bebida/Porcao -> Entrega (rua, numero e bairro) -> Pagamento (Pix, Cartao ou Dinheiro/troco) -> Resumo com soma exata pedindo confirmacao.\nFECHAMENTO AUTOMATICO: Somente quando o cliente CONFIRMAR o resumo final, inclua na ultima linha:\n[FECHAR_PEDIDO:{\"items\":[{\"product_id\":\"ID\",\"name\":\"Nome\",\"quantity\":1,\"unit_price\":25.00,\"notes\":\"obs\"}],\"delivery_type\":\"delivery\",\"address_text\":\"Rua, num, Bairro\",\"district\":\"Bairro\",\"delivery_fee\":5.00,\"payment_method\":\"pix\",\"change_for\":0,\"note\":\"obs geral\",\"total\":30.00}]",
    hist ? "HISTORICO:\n" + hist : "",
    "MENSAGEM DO CLIENTE: " + text
  ].filter(Boolean).join("\n\n");

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
  return typeof res === "string" ? res.trim() : String(res ?? "").trim();
};

const moneyCents = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null;
};

const normalizeText = (value = "") =>
  String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const isExplicitOrderConfirmation = (inboundText, history = []) => {
  const answer = normalizeText(inboundText);
  const affirmative = /^(sim|s|confirmo|pode confirmar|pode fechar|pode finalizar|pode mandar|isso|correto|esta correto|tudo certo|fechado)([,.!? ]|$)/.test(answer);
  if (!affirmative) return false;
  const last = [...history].reverse().find((item) => item?.from === "vick");
  if (!last?.text) return false;
  const previous = normalizeText(last.text);
  const askedToConfirm = /(confirma|confirmar|posso fechar|posso finalizar|posso enviar|esta correto|tudo certo)/.test(previous);
  const containsOrderSummary = /total/.test(previous) && /r\$\s*\d/.test(previous);
  return askedToConfirm && containsOrderSummary;
};

const createOrderFromTag = async (db, { config, message, customerName, rawReply, products = [], zones = [], allowFinalize = false }) => {
  const sendMenu = /\[ENVIAR_CARDAPIO\]/.test(rawReply);
  let cleanReply = rawReply.replace(/\[ENVIAR_CARDAPIO\]/g, "").trim();
  const match = cleanReply.match(/\[FECHAR_PEDIDO:(\{[\s\S]*\})\]/);
  if (!match) return { cleanReply, orderCreated: null, sendMenu };
  cleanReply = cleanReply.replace(match[0], "").trim();
  try {
    const data = JSON.parse(match[1]);
    if (!data || !Array.isArray(data.items) || data.items.length === 0 || data.items.length > 30) {
      throw new Error("Itens do pedido inválidos.");
    }

    const catalog = new Map((products || []).map((p) => [String(p.id), p]));
    const items = data.items.map((item) => {
      const product = catalog.get(String(item.product_id || ""));
      const quantity = Number(item.quantity);
      if (!product || product.available === false || ["pausado", "esgotado"].includes(String(product.status || "").toLowerCase())) {
        throw new Error("Produto indisponível ou inexistente.");
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new Error("Quantidade inválida.");
      }
      const base = moneyCents(product.price);
      const promo = moneyCents(product.promo_price);
      const unitCents = promo !== null && promo > 0 ? promo : base;
      if (unitCents === null || unitCents <= 0) throw new Error("Preço do produto inválido.");
      return {
        product_id: String(product.id),
        name: String(product.name),
        quantity,
        unit_price: unitCents / 100,
        total: (unitCents * quantity) / 100,
        notes: String(item.notes || "").slice(0, 500),
      };
    });

    const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.total * 100), 0);
    const deliveryType = String(data.delivery_type || "delivery").toLowerCase();
    if (deliveryType !== "delivery") throw new Error("A Lord Burger trabalha somente com entrega.");
    if (config.order_delivery === false) throw new Error("A loja não está aceitando entregas no momento.");

    let deliveryFeeCents = 0;
    let matchedZone = null;
    let address;
    {
      const district = String(data.district || "").trim();
      const addressText = String(data.address_text || "").trim();
      if (!district || !addressText || addressText.length > 500) throw new Error("Endereço incompleto.");
      const normalizedDistrict = normalizeText(district);
      const allZones = Array.isArray(zones) ? zones : [];
      const activeZones = allZones.filter((z) => z.active !== false);
      if (allZones.length > 0 && activeZones.length === 0) {
        throw new Error("A área de entrega está temporariamente indisponível.");
      }
      matchedZone = activeZones.find((z) => {
        const names = [z.name, ...(String(z.neighborhoods || "").split(/[,;\n]/))];
        return names.some((name) => {
          const candidate = normalizeText(name);
          return candidate && (candidate === normalizedDistrict || normalizedDistrict.includes(candidate));
        });
      }) || null;
      if (allZones.length > 0 && !matchedZone) {
        throw new Error("Bairro não identificado na área de entrega.");
      }
      const configuredFee = matchedZone ? matchedZone.fee : config.courier_default_fee;
      const fee = moneyCents(configuredFee);
      if (fee === null) throw new Error("Taxa de entrega padrão inválida. A loja precisa configurar a taxa no painel.");
      const freeAbove = moneyCents(config.free_delivery_above);
      deliveryFeeCents = freeAbove !== null && freeAbove > 0 && subtotalCents >= freeAbove ? 0 : fee;
      address = { type: "delivery", full_address: addressText, district };
    }

    const minimumOrder = moneyCents(matchedZone?.min_order ?? config.min_order);
    if (minimumOrder !== null && minimumOrder > 0 && subtotalCents < minimumOrder) {
      throw new Error("Pedido abaixo do valor mínimo.");
    }

    const allowedPayments = [];
    if (config.payment_pix !== false) allowedPayments.push("pix");
    if (config.payment_card !== false) allowedPayments.push("cartao", "cartão");
    if (config.payment_cash !== false) allowedPayments.push("dinheiro", "dinheiro/troco");
    const paymentMethod = normalizeText(data.payment_method).replace("dinheiro troco", "dinheiro");
    if (!allowedPayments.includes(paymentMethod)) throw new Error("Forma de pagamento indisponível.");
    const changeFor = moneyCents(data.change_for || 0);
    if (changeFor === null || (paymentMethod !== "dinheiro" && changeFor > 0)) throw new Error("Troco inválido.");

    const totalCents = subtotalCents + deliveryFeeCents;
    if (!allowFinalize) {
      const money = (cents) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
      const itemSummary = items.map((item) => item.quantity + "x " + item.name).join(", ");
      const paymentSummary = paymentMethod === "dinheiro" && changeFor > 0
        ? "Pagamento em dinheiro, troco para " + money(changeFor)
        : "Pagamento: " + paymentMethod;
      return {
        cleanReply: "Só confirmando: " + itemSummary + ". Entrega em " + address.district + ". " + paymentSummary + ". Total: " + money(totalCents) + ". Posso confirmar e enviar para a cozinha?",
        orderCreated: null,
        sendMenu,
      };
    }
    const providerMessageId = String(message.providerMessageId || "").trim();
    if (!providerMessageId) {
      throw new Error("Não consegui identificar com segurança a mensagem de confirmação. Peça ao cliente para confirmar novamente.");
    }
    const now = new Date().toISOString();
    const creation = await db.rpc("create_whatsapp_order_once", {
      p_provider: String(message.provider || "unknown"),
      p_provider_message_id: providerMessageId,
      p_order: {
        restaurant_id: config.id || "",
        channel: "whatsapp",
        traffic_source: "whatsapp_vick",
        status: "novo",
        customer_name: customerName || message.name || "Cliente WhatsApp",
        phone: message.phone,
        placed_at: now,
        items,
        delivery_fee: deliveryFeeCents / 100,
        total: totalCents / 100,
        payment_method: paymentMethod,
        payment_status: "pendente",
        change_for: changeFor / 100,
        address,
        note: String(data.note || "").slice(0, 1000),
      },
    });
    const order = creation?.order || creation;
    if (!order?.id || order.number == null) throw new Error("O banco não confirmou a criação do pedido.");
    if (creation?.duplicate === true) {
      return { cleanReply: "", orderCreated: order, sendMenu: false, duplicateOrder: true };
    }
    return { cleanReply: cleanReply + "\n\nPedido #" + order.number + " enviado para a cozinha! 👨‍🍳", orderCreated: order, sendMenu };
  } catch (error) {
    const reason = error?.message || "Não consegui validar o pedido.";
    return {
      cleanReply: (cleanReply ? cleanReply + "\n\n" : "") +
        "Ainda não finalizei seu pedido porque preciso conferir alguns dados: " + reason +
        " Pode me confirmar essas informações?",
      orderCreated: null,
      sendMenu,
    };
  }
};
const sendMetaPayload = async (endpoint, mt, toPhone, payloadObj) => {
  return fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + mt },
    body: JSON.stringify({ messaging_product: "whatsapp", to: toPhone, ...payloadObj }),
  });
};

const sendReply = async (msg, text, { sendMenu = false, config = {} } = {}) => {
  let lastErr = "sem_credenciais";
  try {
    const mode = config.menu_send_mode || "button";
    const menuUrl = String(config.menu_link_url || "https://lordburger.com.br").trim();
    const pdfUrl = String(config.menu_pdf_url || "").trim();
    const textWithLink = sendMenu && mode === "link" ? text + "\n\nAcesse nosso cardapio digital: " + menuUrl : text;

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
        let r;
        if (sendMenu && mode === "button" && menuUrl) {
          r = await sendMetaPayload(endpoint, mt, toPhone, {
            type: "interactive",
            interactive: {
              type: "cta_url",
              body: { text },
              action: { name: "cta_url", parameters: { display_text: "Abrir Cardápio 🍔", url: menuUrl } },
            },
          });
        } else {
          r = await sendMetaPayload(endpoint, mt, toPhone, { type: "text", text: { body: textWithLink } });
        }

        if (r.ok) {
          if (sendMenu && mode === "pdf" && pdfUrl) {
            await sendMetaPayload(endpoint, mt, toPhone, {
              type: "document",
              document: { link: pdfUrl, filename: "Cardapio-Lord-Burger.pdf", caption: "Cardápio Oficial Lord Burger 🍔" },
            });
          }
          return { sent: true, detail: "ok_" + toPhone };
        }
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
  const [configs, products, zones, pastOrders] = await Promise.all([
    db.entities.StoreConfig.list("-created_date", 1),
    db.entities.Product.list("name", 200),
    db.entities.DeliveryZone.list("name", 100).catch(() => []),
    db.entities.Order.filter({ phone: message.phone }, "-created_date", 5).catch(() => []),
  ]);
  const config = configs?.at(0) || {};
  const now = new Date().toISOString();
  const found = await db.entities.WhatsAppConversation.filter({ customer_phone: message.phone });
  const existing = found?.at(0) || null;
  const history = Array.isArray(existing?.messages) ? existing.messages.slice(-MAX_HISTORY) : [];
  // Meta retries webhook deliveries; skip a message ID already persisted in this conversation.
  if (message.provider === "meta" && message.providerMessageId && history.some((item) => item?.provider_message_id === message.providerMessageId)) {
    return { conversation_id: existing?.id || null, reply: "", order_id: null, replied: true, duplicate: true, detail: "meta_duplicate_ignored" };
  }
  let rawReply = "";
  try {
rawReply = await buildSuperReply(base44, { config, products, zones, pastOrders, text: inboundText, history, customerName: message.name || existing?.customer_name || "", customerPhone: message.phone });
} catch (_) {}
const allowFinalize = isExplicitOrderConfirmation(inboundText, history);
const { cleanReply, orderCreated, sendMenu, duplicateOrder } = rawReply ? await createOrderFromTag(db, { config, message, customerName: existing?.customer_name, rawReply, products, zones, allowFinalize }) : { cleanReply: "", orderCreated: null, sendMenu: false, duplicateOrder: false };
const messages = [...history, { from: "cliente", text: inboundText, at: now, ...(message.provider === "meta" && message.providerMessageId ? { provider_message_id: message.providerMessageId } : {}) }, ...(cleanReply ? [{ from: "vick", text: cleanReply, at: new Date().toISOString() }] : [])].slice(-MAX_HISTORY);
const funnelStatus = orderCreated || existing?.funnel_status === "convertido" ? "convertido" : cleanReply ? "em_atendimento" : existing?.funnel_status || "novo_lead";
const payload = { restaurant_id: config.id || "", customer_phone: message.phone, customer_name: message.name || existing?.customer_name || "", funnel_status: funnelStatus, last_message: cleanReply || inboundText, messages, order_id: orderCreated?.id || existing?.order_id || null, updated_at: now };
const conv = existing ? await db.entities.WhatsAppConversation.update(existing.id, payload) : await db.entities.WhatsAppConversation.create(payload);
const delivery = cleanReply ? await sendReply(message, cleanReply, { sendMenu, config }) : { sent: false, detail: "sem_resposta_ia" };
return { conversation_id: conv.id, reply: cleanReply, order_id: orderCreated?.id || null, replied: delivery.sent, duplicate: Boolean(duplicateOrder), detail: duplicateOrder ? "duplicate_order_suppressed" : delivery.detail };
};
