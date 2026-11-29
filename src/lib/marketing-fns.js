import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const productSchema = z.object({
  name: z.string().min(1).max(120),
  price: z.number().min(0).max(10000).optional(),
  promo_price: z.number().min(0).max(10000).optional(),
  description: z.string().max(300).optional(),
});

const PLATFORM_LABEL = {
  instagram_feed: "Feed do Instagram",
  instagram_stories: "Stories do Instagram",
  facebook_feed: "Feed do Facebook",
  google_business: "Google Meu Negócio",
};

const menuLine = (product) => {
  const promo = Number(product.promo_price || 0);
  const price = Number(product.price || 0);
  const priceLabel =
    promo > 0 && price > 0 && promo < price
      ? `de R$ ${price.toFixed(2)} por R$ ${promo.toFixed(2)}`
      : price > 0
        ? `R$ ${price.toFixed(2)}`
        : "";
  return `- ${product.name}${priceLabel ? ` (${priceLabel})` : ""}${
    product.description ? `: ${product.description}` : ""
  }`;
};

// Anderson — 3 variações de teste geradas a partir do cardápio real
export const generateAdVariants = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      products: z.array(productSchema).min(1).max(12),
      city: z.string().max(80).optional(),
      radius: z.number().min(1).max(60).optional(),
      destination: z.enum(["cardapio", "whatsapp"]).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const prompt = `Você é o Anderson, gestor de tráfego pago do delivery Lord Burger em ${data.city || "Formosa-GO"}.
Gere 3 variações de anúncio de teste (A/B/C) para Meta Ads (Facebook e Instagram) e para o Google Meu Negócio.
Produtos reais do cardápio:
${data.products.map(menuLine).join("\n")}

Raio de entrega: ${data.radius || 5} km. Destino do clique: ${
      data.destination === "whatsapp" ? "WhatsApp com atendimento automático" : "cardápio digital"
    }.

Regras: português do Brasil; cada variação destaca um produto diferente quando possível; headline curta com no máximo 40 caracteres; texto principal com no máximo 180 caracteres, apetitoso e direto, com 1 a 2 emojis de comida, citando entrega em ${data.city || "Formosa-GO"} e o raio de ${data.radius || 5} km; CTA curto ("Pedir agora", "Ver cardápio" ou "Peça pelo WhatsApp"); google_post com no máximo 200 caracteres para o Google Meu Negócio; hashtags separadas por espaço começando com #, incluindo a cidade. Nunca invente preços diferentes dos informados.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          variants: {
            type: "array",
            items: {
              type: "object",
              properties: {
                product: { type: "string" },
                headline: { type: "string" },
                primary_text: { type: "string" },
                cta: { type: "string" },
                google_post: { type: "string" },
                hashtags: { type: "string" },
              },
              required: ["product", "headline", "primary_text", "cta"],
            },
          },
        },
        required: ["variants"],
      },
    });

    return { variants: (result?.variants || []).slice(0, 3) };
  });

// Anderson — copy a partir de uma foto ou vídeo enviado pelo lojista
export const generateAdCopy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productName: z.string().min(1).max(120),
      price: z.number().min(0).max(10000).optional(),
      theme: z.string().max(200).optional(),
      platform: z.enum(["meta", "google"]).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const prompt = `Você é o Anderson, gestor de tráfego pago do delivery Lord Burger.
Crie a copy de um anúncio para ${data.platform === "google" ? "Google Meu Negócio" : "Facebook e Instagram"} destacando "${
      data.productName
    }"${data.price ? ` por R$ ${data.price.toFixed(2)}` : ""}.
${data.theme ? `Contexto do lojista: ${data.theme}` : ""}
Regras: português do Brasil, tom direto e apetitoso, sem promessas falsas. Headline até 40 caracteres. Texto principal até 180 caracteres com convite para pedir. CTA curto. google_post até 200 caracteres para o perfil do Google. Hashtags separadas por espaço.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          headline: { type: "string" },
          primary_text: { type: "string" },
          cta: { type: "string" },
          google_post: { type: "string" },
          hashtags: { type: "string" },
        },
        required: ["headline", "primary_text", "cta"],
      },
    });

    return {
      headline: result?.headline || "",
      primary_text: result?.primary_text || "",
      cta: result?.cta || "Pedir agora",
      google_post: result?.google_post || "",
      hashtags: result?.hashtags || "",
    };
  });

// Kleber — legenda e hashtags de um post
export const generateSocialCaption = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productName: z.string().min(1).max(120),
      price: z.number().min(0).max(10000).optional(),
      fullPrice: z.number().min(0).max(10000).optional(),
      city: z.string().max(80).optional(),
      platform: z.enum(["instagram_feed", "instagram_stories", "facebook_feed", "google_business"]),
      theme: z.string().max(200).optional(),
      current: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const city = data.city || "Formosa-GO";
    const priceLabel =
      data.fullPrice && data.price && data.fullPrice > data.price
        ? ` (de R$ ${data.fullPrice.toFixed(2)} por R$ ${data.price.toFixed(2)})`
        : data.price
          ? ` (R$ ${data.price.toFixed(2)})`
          : "";
    const prompt = `Você é o Kleber, social media do delivery Lord Burger, marca de hamburgueria artesanal com identidade preta e dourada, que entrega em ${city}.
Crie a legenda de um post para ${PLATFORM_LABEL[data.platform]} sobre "${data.productName}"${priceLabel}.
${data.theme ? `Contexto: ${data.theme}` : ""}
${data.current ? `Legenda atual que precisa melhorar: "${data.current}"` : ""}
Regras: português do Brasil, no máximo 3 frases, tom convidativo e com fome, com 1 a 2 emojis de comida, cite o delivery em ${city} e o pedido pelo cardápio ou WhatsApp. Hashtags locais de ${city} e de hamburgueria separadas por espaço.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: { caption: { type: "string" }, hashtags: { type: "string" } },
        required: ["caption"],
      },
    });

    return { caption: result?.caption || "", hashtags: result?.hashtags || "" };
  });

// Kleber — semana de posts de uma vez
export const generateSocialWeek = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      products: z.array(productSchema).min(1).max(12),
      count: z.number().int().min(2).max(8).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const count = data.count || 5;
    const prompt = `Você é o Kleber, social media do delivery Lord Burger (identidade preta e dourada).
Monte ${count} publicações da semana a partir destes produtos reais:
${data.products.map(menuLine).join("\n")}

Distribua entre os formatos: instagram_feed, instagram_stories, facebook_feed e google_business (use pelo menos um de cada).
Regras: português do Brasil, legendas com no máximo 3 frases, tom convidativo, no máximo 2 emojis, cite pedido pelo cardápio ou WhatsApp. Hashtags locais separadas por espaço. Não repita o mesmo produto em todas as publicações.`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          posts: {
            type: "array",
            items: {
              type: "object",
              properties: {
                platform: {
                  type: "string",
                  enum: ["instagram_feed", "instagram_stories", "facebook_feed", "google_business"],
                },
                product_name: { type: "string" },
                caption: { type: "string" },
                hashtags: { type: "string" },
              },
              required: ["platform", "product_name", "caption"],
            },
          },
        },
        required: ["posts"],
      },
    });

    return { posts: (result?.posts || []).slice(0, count) };
  });

// Kleber — arte do post gerada a partir do produto
export const generatePostArt = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      productName: z.string().min(1).max(120),
      theme: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    const prompt = `Fotografia publicitária apetitosa de ${data.productName} para o delivery Lord Burger. ${
      data.theme ? `${data.theme}. ` : ""
    }Fundo preto profundo com detalhes dourados, iluminação dramática lateral, textura realista, vapor suave, composição centralizada em plano fechado, estilo editorial de hamburgueria artesanal. Sem texto, sem letras, sem logotipos.`;

    const result = await base44.asServiceRole.integrations.Core.GenerateImage({ prompt });
    return { url: result?.url || "" };
  });

// Rastreamento público do cardápio: registra o evento do funil com os parâmetros UTM
export const recordAdEvent = createServerFn({ method: "POST" })
  .validator(
    z.object({
      type: z.enum(["view_content", "add_to_cart", "initiate_checkout", "purchase"]),
      campaign: z.string().max(80).optional(),
      utm_source: z.string().max(80).optional(),
      utm_medium: z.string().max(80).optional(),
      utm_campaign: z.string().max(80).optional(),
      session_id: z.string().max(64).optional(),
      value: z.number().min(0).max(100000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = (context.getBase44?.() || (await import("@/api/base44Server")).default);
    await base44.asServiceRole.entities.AdEvent.create({
      type: data.type,
      campaign: data.campaign || data.utm_campaign || "",
      utm_source: data.utm_source || "",
      utm_medium: data.utm_medium || "",
      utm_campaign: data.utm_campaign || "",
      session_id: data.session_id || "",
      value: data.value || 0,
      platform: data.utm_source === "google" ? "google" : data.utm_source ? "meta" : "organico",
    });
    return { ok: true };
  });