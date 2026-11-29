import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export const DEFAULT_CONFIG = {
  store_name: "Lord Burger",
  tagline: "Hamburgueria artesanal · Formosa - GO",
  whatsapp: "",
  address: "",
  city: "Formosa",
  state: "GO",
  address_zip: "",
  address_street: "",
  address_number: "",
  address_complement: "",
  address_district: "",
  address_reference: "",
  lat: 0,
  lng: 0,
  service_radius: 5,
  company_legal_name: "",
  company_trade_name: "",
  company_doc: "",
  company_ie: "",
  company_phone: "",
  company_email: "",
  company_responsible: "",
  banner_url: "",
  logo_url: "",
  brand_name: "",
  brand_phrase: "",
  unit_name: "",
  menu_slug: "",
  open_now: true,
  accept_orders: true,
  min_order: 25,
  free_delivery_above: 120,
  avg_prep_time: 28,
  ai_name: "Chef Bot",
  ai_tone: "amigável",
  ai_instructions:
    "Fale como um atendente de balcão simpático e direto. Sugira acompanhamentos e bebidas, confirme endereço e forma de pagamento.",
  ai_auto_accept: true,
  ai_enabled: true,
  ai_hours: "sempre",
  ai_test_mode: false,
  ai_audio: true,
  ai_voice: "",
  ai_voice_speed: "normal",
  ai_style: "objetivo",
  ai_emoji: "moderado",
  ai_advanced: true,
  ai_persona: "",
  ai_avoid: "",
  ai_take_orders: true,
  ai_whatsapp_number: "",
  ai_whatsapp_connected: false,
  welcome_message: "Oi! Sou o Chef Bot, atendente do ChefFlow Burger. Quer ver o cardápio ou fazer um pedido?",
  cart_recovery: true,
  cart_recovery_minutes: 20,
  cart_recovery_discount: 10,
  inactive_blast: false,
  inactive_days: 30,
  cashback_percent: 3,
  payment_pix: true,
  payment_card: true,
  payment_cash: true,
  online_payment: false,
  pix_key: "",
  card_fee: 0,
  open_from: "18:00",
  open_to: "23:30",
  open_days: ["ter", "qua", "qui", "sex", "sab", "dom"],
  order_delivery: true,
  order_pickup: true,
  order_counter: true,
  loyalty_enabled: true,
  referral_bonus: 420,
  notify_new_order: true,
  notify_status: true,
  notify_daily: false,
  notify_phone: "",
  kds_sound: true,
  kds_warn_minutes: 15,
  kds_auto_advance: false,
  kds_show_notes: true,
  printer_name: "Cozinha",
  print_width: "80",
  auto_print: true,
  print_coupon: true,
  nfe_enabled: false,
  nfe_cnpj: "",
  nfe_ie: "",
  nfe_regime: "simples",
  nfe_series: "1",
  nfe_auto: false,
  courier_auto_assign: true,
  courier_default_fee: 6,
  courier_max_distance: 8,
  courier_payment_mode: "por_entrega",
  finance_close_day: 1,
  finance_fee_percent: 2.99,
  finance_include_delivery: true,
  agent_anderson_enabled: true,
  agent_kleber_enabled: true,
  agent_marta_enabled: true,
  click_destination: "cardapio",
  geo_radius: 5,
  ads_auto_weekly: true,
  ads_last_generated_at: "",
  auto_reinvest: true,
  reinvest_day: "quarta",
  extra_boost: 0,
  social_auto_weekly: true,
  meta_business_id: "",
  meta_page_id: "",
  meta_instagram_id: "",
  meta_ad_account_id: "",
  meta_pixel_id: "",
  meta_capi_token: "",
  gtm_id: "",
  ga4_id: "",
  google_business_id: "",
  google_business_connected: false,
};

export async function loadStoreConfig() {
  const existing = await base44.entities.StoreConfig.list("-created_date", 1);
  if (existing?.length) return existing[0];
  return base44.entities.StoreConfig.create(DEFAULT_CONFIG);
}

export default function useStoreConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadStoreConfig().then((record) => {
      if (!active) return;
      setConfig(record);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const save = async (patch) => {
    if (!config) return null;
    setConfig((prev) => ({ ...prev, ...patch }));
    return base44.entities.StoreConfig.update(config.id, patch);
  };

  return { config, loading, save };
}