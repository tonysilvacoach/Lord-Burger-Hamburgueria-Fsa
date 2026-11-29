import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const toNumber = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);

const priceOf = (product) => {
  const promo = toNumber(product.promo_price);
  return promo > 0 ? promo : toNumber(product.price);
};

const isSellable = (product) =>
  product.available !== false && product.status !== "pausado" && product.status !== "esgotado";

const WEEKDAYS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];

// Origem do tráfego do pedido a partir do utm_source capturado no cardápio.
const trafficSourceOf = (source = "") => {
  const value = String(source).toLowerCase();
  if (!value) return "organico";
  if (value.includes("google")) return "google_meu_negocio";
  if (value.includes("whats")) return "whatsapp_vick";
  if (["meta", "facebook", "instagram", "fb", "ig"].some((key) => value.includes(key))) return "meta_ads";
  return "organico";
};

// Cardápio público: lido sem sessão, por isso o serviço responde apenas com os
// campos que o cliente final pode ver (nunca custos, códigos internos ou equipe).
export const getPublicMenu = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const db = (context.getBase44?.() || (await import("@/api/base44Server")).default).asServiceRole;
  const [configs, categories, products] = await Promise.all([
    db.entities.StoreConfig.list("-created_date", 1),
    db.entities.MenuCategory.list("position", 100),
    db.entities.Product.list("name", 300),
  ]);

  const config = configs?.[0] || {};
  const activeCategories = (categories || []).filter((category) => category.active !== false);
  const activeNames = new Set(activeCategories.map((category) => category.name));

  return {
    store: {
      name: config.store_name || "Cardápio digital",
      tagline: config.tagline || "",
      address: config.address || "",
      city: config.city || "",
      whatsapp: config.whatsapp || "",
      banner_url: config.banner_url || "",
      logo_url: config.logo_url || "",
      brand_name: config.brand_name || "",
      brand_phrase: config.brand_phrase || "",
      unit_name: config.unit_name || "",
      menu_slug: config.menu_slug || "",
      open_now: config.open_now !== false,
      accept_orders: config.accept_orders !== false,
      min_order: toNumber(config.min_order),
      free_delivery_above: toNumber(config.free_delivery_above),
      delivery_fee: toNumber(config.courier_default_fee),
      avg_prep_time: toNumber(config.avg_prep_time),
      order_delivery: config.order_delivery !== false,
      order_pickup: config.order_pickup !== false,
      payments: {
        pix: config.payment_pix !== false,
        card: config.payment_card !== false,
        cash: config.payment_cash !== false,
      },
      tracking: {
        meta_pixel_id: config.meta_pixel_id || "",
        ga4_id: config.ga4_id || "",
        gtm_id: config.gtm_id || "",
      },
    },
    categories: activeCategories.map((category) => ({ id: category.id, name: category.name })),
    products: (products || [])
      .filter(isSellable)
      .filter((product) => activeNames.has(product.category))
      .map((product) => ({
        id: product.id,
        name: product.name,
        description: product.description || "",
        price: priceOf(product),
        full_price: toNumber(product.price),
        promo: toNumber(product.promo_price) > 0,
        badge: product.badge || "",
        category: product.category || "Outros",
        image_url: product.image_url || "",
      })),
  };
});

const addressSchema = z.object({
  street: z.string().max(120).optional(),
  number: z.string().max(20).optional(),
  complement: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  zip: z.string().max(12).optional(),
});

// Pedido vindo do cardápio digital. Público por natureza: os preços, a taxa e o
// pedido mínimo são sempre recalculados aqui a partir do catálogo da loja, e o
// retorno traz apenas o número e o total do pedido recém-criado.
export const submitOrder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      items: z
        .array(z.object({ product_id: z.string().min(1).max(64), qty: z.number().int().min(1).max(50) }))
        .min(1)
        .max(30),
      customer_name: z.string().min(2).max(80),
      phone: z.string().min(8).max(24),
      mode: z.enum(["delivery", "pickup"]),
      address: addressSchema.optional(),
      payment_method: z.enum(["pix", "cartao", "dinheiro"]),
      change_for: z.number().min(0).max(10000).optional(),
      note: z.string().max(300).optional(),
      utm: z
        .object({
          source: z.string().max(80).optional(),
          medium: z.string().max(80).optional(),
          campaign: z.string().max(80).optional(),
        })
        .optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const db = (context.getBase44?.() || (await import("@/api/base44Server")).default).asServiceRole;
    const [configs, products] = await Promise.all([
      db.entities.StoreConfig.list("-created_date", 1),
      db.entities.Product.list("name", 300),
    ]);
    const config = configs?.[0] || {};

    if (config.open_now === false || config.accept_orders === false) {
      return { ok: false, message: "A loja está fechada para novos pedidos neste momento." };
    }

    const byId = new Map((products || []).map((product) => [product.id, product]));
    const items = [];
    const lines = [];
    for (const line of data.items) {
      const product = byId.get(line.product_id);
      if (!product || !isSellable(product)) continue;
      items.push({ name: product.name, qty: line.qty, unit_price: priceOf(product) });
      lines.push({ product_id: product.id, name: product.name, qty: line.qty });
    }
    if (!items.length) {
      return { ok: false, message: "Os itens escolhidos não estão mais disponíveis." };
    }

    const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.qty, 0);
    const minOrder = toNumber(config.min_order);
    if (minOrder > 0 && subtotal < minOrder) {
      return { ok: false, message: `O pedido mínimo da loja é ${minOrder.toFixed(2)}.` };
    }

    const freeAbove = toNumber(config.free_delivery_above);
    const deliveryFee =
      data.mode === "pickup"
        ? 0
        : freeAbove > 0 && subtotal >= freeAbove
          ? 0
          : toNumber(config.courier_default_fee);
    const total = subtotal + deliveryFee;

    const last = await db.entities.Order.list("-number", 1);
    const number = (toNumber(last?.[0]?.number) || 1000) + 1;

    const address =
      data.mode === "pickup"
        ? { street: "Retirada no balcão", district: config.address || "", city: config.city || "" }
        : data.address || {};

    const restaurantId = config.id || "";
    const weekday = WEEKDAYS[new Date().getDay()];
    const topLine = [...lines].sort((a, b) => b.qty - a.qty)[0];

    // Liga o pedido ao cliente do CRM (criado ou atualizado pelo telefone).
    let customerId = "";
    try {
      const phone = String(data.phone).replace(/\D/g, "");
      const existing = phone ? (await db.entities.Customer.filter({ phone }))[0] : null;
      const totalOrders = toNumber(existing?.total_orders) + 1;
      const totalSpent = toNumber(existing?.total_spent) + total;
      const customerPayload = {
        restaurant_id: restaurantId,
        name: data.customer_name,
        phone,
        total_orders: totalOrders,
        total_spent: Number(totalSpent.toFixed(2)),
        avg_ticket: Number((totalSpent / totalOrders).toFixed(2)),
        last_order_at: new Date().toISOString(),
        favorite_weekday: existing?.favorite_weekday || weekday,
        favorite_product_id: topLine?.product_id || existing?.favorite_product_id || "",
        favorite_product_name: topLine?.name || existing?.favorite_product_name || "",
      };
      const customer = existing
        ? await db.entities.Customer.update(existing.id, customerPayload)
        : await db.entities.Customer.create(customerPayload);
      customerId = customer?.id || "";
    } catch {
      // o pedido nunca depende do CRM
    }

    await db.entities.Order.create({
      number,
      restaurant_id: restaurantId,
      customer_id: customerId,
      channel: "link_direto",
      traffic_source: trafficSourceOf(data.utm?.source),
      status: "novos",
      customer_name: data.customer_name,
      phone: data.phone,
      placed_at: new Date().toISOString(),
      items,
      delivery_fee: deliveryFee,
      total,
      payment_method: data.payment_method,
      payment_status: "na_entrega",
      change_for: data.change_for,
      address,
      note: data.note || "",
      utm_source: data.utm?.source || "",
      utm_medium: data.utm?.medium || "",
      utm_campaign: data.utm?.campaign || "",
    });

    try {
      await db.entities.Product.bulkUpdate(
        lines.map((line) => ({
          id: line.product_id,
          total_sales: toNumber(byId.get(line.product_id)?.total_sales) + line.qty,
        })),
      );
    } catch {
      // o pedido nunca depende da contagem de vendas
    }

    if (data.utm?.campaign) {
      try {
        await db.entities.AdEvent.create({
          type: "purchase",
          campaign: data.utm.campaign,
          utm_source: data.utm.source || "",
          utm_medium: data.utm.medium || "",
          utm_campaign: data.utm.campaign,
          value: total,
          platform: data.utm.source === "google" ? "google" : "meta",
        });

        const campaigns = await db.entities.Campaign.filter({ utm_campaign: data.utm.campaign });
        const campaign = campaigns?.[0];
        if (campaign) {
          const conversions = toNumber(campaign.conversions) + 1;
          const revenue = toNumber(campaign.revenue) + total;
          const budget = toNumber(campaign.budget);
          await db.entities.Campaign.update(campaign.id, {
            conversions,
            revenue: Number(revenue.toFixed(2)),
            roas: budget > 0 ? Number((revenue / budget).toFixed(2)) : 0,
          });
        }
      } catch {
        // rastreamento nunca bloqueia a criação do pedido
      }
    }

    return { ok: true, number, total };
  });