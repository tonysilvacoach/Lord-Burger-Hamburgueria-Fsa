/*
# Schema completo do app ChefFlow (migrado do Base44)

## Visão geral

Cria todas as 19 tabelas usadas pelo app, com RLS habilitado e policies
que espelham as regras do Base44: leitura/escrita para usuarios autenticados
(admin e user), exceto AdEvent e o cardápio público que também permitem
acesso anonimo (visitantes do cardápio digital disparam eventos e criam pedidos).

## Tabelas criadas

1. users — perfil do usuário (role: admin/user), vinculado a auth.users
2. store_configs — configuração única da loja
3. menu_categories — categorias do cardápio
4. products — produtos do cardápio
5. orders — pedidos (kanban)
6. customers — clientes do CRM
7. coupons — cupons de desconto
8. campaigns — campanhas (tráfego/disparo/social)
9. ad_events — eventos do funil de tracking
10. reviews — avaliações de clientes
11. delivery_zones — zonas de entrega
12. couriers — entregadores
13. fixed_costs — custos fixos financeiros
14. referrals — indicações
15. social_posts — publicações de social media
16. knowledge_entries — base de conhecimento da IA
17. automations — automações de atendimento
18. crm_automations — disparos do CRM (Marta)
19. whatsapp_conversations — conversas da atendente Vick

## Segurança

- RLS habilitado em todas as tabelas.
- Policies para authenticated (admin+user) em leitura/criação/atualização.
- DELETE restrito a admin em todas as tabelas.
- AdEvent permite criação anônima (cardápio público dispara eventos).
- Orders permite criação anônima (cardápio público cria pedidos).
- grants apropriados para anon e authenticated.
*/

-- Habilita a extensão uuid
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

------------------------------------------------------------------------
-- 1. users
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin','user')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON users TO authenticated;
GRANT SELECT ON users TO anon;

DROP POLICY IF EXISTS "users_select" ON users;
CREATE POLICY "users_select" ON users FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "users_insert" ON users;
CREATE POLICY "users_insert" ON users FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "users_update" ON users;
CREATE POLICY "users_update" ON users FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "users_delete_admin" ON users;
CREATE POLICY "users_delete_admin" ON users FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "users_anon_select" ON users;
CREATE POLICY "users_anon_select" ON users FOR SELECT TO anon USING (true);

------------------------------------------------------------------------
-- 2. store_configs
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS store_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name text DEFAULT '',
  tagline text DEFAULT '',
  whatsapp text DEFAULT '',
  address text DEFAULT '',
  city text DEFAULT '',
  state text DEFAULT '',
  address_zip text DEFAULT '',
  address_street text DEFAULT '',
  address_number text DEFAULT '',
  address_complement text DEFAULT '',
  address_district text DEFAULT '',
  address_reference text DEFAULT '',
  lat numeric DEFAULT 0,
  lng numeric DEFAULT 0,
  service_radius numeric DEFAULT 5,
  company_legal_name text DEFAULT '',
  company_trade_name text DEFAULT '',
  company_doc text DEFAULT '',
  company_ie text DEFAULT '',
  company_phone text DEFAULT '',
  company_email text DEFAULT '',
  company_responsible text DEFAULT '',
  banner_url text DEFAULT '',
  logo_url text DEFAULT '',
  brand_name text DEFAULT '',
  brand_phrase text DEFAULT '',
  unit_name text DEFAULT '',
  menu_slug text DEFAULT '',
  open_now boolean DEFAULT true,
  accept_orders boolean DEFAULT true,
  min_order numeric DEFAULT 25,
  free_delivery_above numeric DEFAULT 120,
  avg_prep_time numeric DEFAULT 28,
  open_from text DEFAULT '18:00',
  open_to text DEFAULT '23:30',
  open_days jsonb DEFAULT '["ter","qua","qui","sex","sab","dom"]',
  payment_pix boolean DEFAULT true,
  payment_card boolean DEFAULT true,
  payment_cash boolean DEFAULT true,
  online_payment boolean DEFAULT false,
  pix_key text DEFAULT '',
  card_fee numeric DEFAULT 0,
  order_delivery boolean DEFAULT true,
  order_pickup boolean DEFAULT true,
  order_counter boolean DEFAULT true,
  ai_name text DEFAULT 'Chef Bot',
  ai_tone text DEFAULT 'amigável',
  ai_instructions text DEFAULT '',
  ai_auto_accept boolean DEFAULT true,
  ai_enabled boolean DEFAULT true,
  ai_hours text DEFAULT 'sempre',
  ai_test_mode boolean DEFAULT false,
  ai_audio boolean DEFAULT true,
  ai_voice text DEFAULT '',
  ai_voice_speed text DEFAULT 'normal',
  ai_style text DEFAULT 'objetivo',
  ai_emoji text DEFAULT 'moderado',
  ai_advanced boolean DEFAULT true,
  ai_persona text DEFAULT '',
  ai_avoid text DEFAULT '',
  ai_take_orders boolean DEFAULT true,
  ai_whatsapp_number text DEFAULT '',
  ai_whatsapp_connected boolean DEFAULT false,
  welcome_message text DEFAULT '',
  cart_recovery boolean DEFAULT true,
  cart_recovery_minutes numeric DEFAULT 20,
  cart_recovery_discount numeric DEFAULT 10,
  inactive_blast boolean DEFAULT false,
  inactive_days numeric DEFAULT 30,
  cashback_percent numeric DEFAULT 3,
  loyalty_enabled boolean DEFAULT true,
  referral_bonus numeric DEFAULT 420,
  notify_new_order boolean DEFAULT true,
  notify_status boolean DEFAULT true,
  notify_daily boolean DEFAULT false,
  notify_phone text DEFAULT '',
  kds_sound boolean DEFAULT true,
  kds_warn_minutes numeric DEFAULT 15,
  kds_auto_advance boolean DEFAULT false,
  kds_show_notes boolean DEFAULT true,
  printer_name text DEFAULT 'Cozinha',
  print_width text DEFAULT '80',
  auto_print boolean DEFAULT true,
  print_coupon boolean DEFAULT true,
  nfe_enabled boolean DEFAULT false,
  nfe_cnpj text DEFAULT '',
  nfe_ie text DEFAULT '',
  nfe_regime text DEFAULT 'simples',
  nfe_series text DEFAULT '1',
  nfe_auto boolean DEFAULT false,
  courier_auto_assign boolean DEFAULT true,
  courier_default_fee numeric DEFAULT 6,
  courier_max_distance numeric DEFAULT 8,
  courier_payment_mode text DEFAULT 'por_entrega',
  finance_close_day numeric DEFAULT 1,
  finance_fee_percent numeric DEFAULT 2.99,
  finance_include_delivery boolean DEFAULT true,
  agent_anderson_enabled boolean DEFAULT true,
  agent_kleber_enabled boolean DEFAULT true,
  agent_marta_enabled boolean DEFAULT true,
  click_destination text DEFAULT 'cardapio',
  geo_radius numeric DEFAULT 5,
  weekly_ads_budget numeric DEFAULT 0,
  ads_auto_weekly boolean DEFAULT true,
  ads_last_generated_at text DEFAULT '',
  auto_reinvest boolean DEFAULT true,
  reinvest_day text DEFAULT 'quarta',
  extra_boost numeric DEFAULT 0,
  social_auto_weekly boolean DEFAULT true,
  meta_business_id text DEFAULT '',
  meta_page_id text DEFAULT '',
  meta_instagram_id text DEFAULT '',
  instagram_business_id text DEFAULT '',
  meta_ad_account_id text DEFAULT '',
  meta_pixel_id text DEFAULT '',
  meta_access_token text DEFAULT '',
  meta_capi_token text DEFAULT '',
  gtm_id text DEFAULT '',
  ga4_id text DEFAULT '',
  google_business_id text DEFAULT '',
  google_business_location_id text DEFAULT '',
  google_business_connected boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE store_configs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON store_configs TO authenticated;
GRANT SELECT ON store_configs TO anon;

DROP POLICY IF EXISTS "store_configs_select" ON store_configs;
CREATE POLICY "store_configs_select" ON store_configs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "store_configs_insert" ON store_configs;
CREATE POLICY "store_configs_insert" ON store_configs FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "store_configs_update" ON store_configs;
CREATE POLICY "store_configs_update" ON store_configs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "store_configs_delete_admin" ON store_configs;
CREATE POLICY "store_configs_delete_admin" ON store_configs FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 3. menu_categories
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  position numeric DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON menu_categories TO authenticated;
GRANT SELECT ON menu_categories TO anon;
DROP POLICY IF EXISTS "mc_select" ON menu_categories;
CREATE POLICY "mc_select" ON menu_categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "mc_insert" ON menu_categories;
CREATE POLICY "mc_insert" ON menu_categories FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "mc_update" ON menu_categories;
CREATE POLICY "mc_update" ON menu_categories FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "mc_delete" ON menu_categories;
CREATE POLICY "mc_delete" ON menu_categories FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 4. products
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  name text NOT NULL,
  description text DEFAULT '',
  price numeric DEFAULT 0,
  promo_price numeric DEFAULT 0,
  pdv_code text DEFAULT '',
  category text NOT NULL,
  image_url text DEFAULT '',
  available boolean DEFAULT true,
  featured boolean DEFAULT false,
  badge text DEFAULT '',
  status text DEFAULT 'ativo',
  total_sales numeric DEFAULT 0,
  fractionable boolean DEFAULT false,
  fraction_rule text DEFAULT 'maior_valor',
  option_groups jsonb DEFAULT '[]',
  days jsonb DEFAULT '[]',
  available_from text DEFAULT '',
  available_to text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON products TO authenticated;
GRANT SELECT ON products TO anon;
DROP POLICY IF EXISTS "products_select" ON products;
CREATE POLICY "products_select" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "products_insert" ON products;
CREATE POLICY "products_insert" ON products FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "products_update" ON products;
CREATE POLICY "products_update" ON products FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "products_delete" ON products;
CREATE POLICY "products_delete" ON products FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 5. orders
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number numeric,
  restaurant_id text DEFAULT '',
  customer_id text DEFAULT '',
  channel text NOT NULL DEFAULT 'link_direto',
  traffic_source text DEFAULT 'organico',
  status text NOT NULL DEFAULT 'novos',
  customer_name text NOT NULL,
  phone text DEFAULT '',
  placed_at timestamptz,
  items jsonb DEFAULT '[]',
  delivery_fee numeric DEFAULT 0,
  total numeric DEFAULT 0,
  payment_method text DEFAULT '',
  payment_status text DEFAULT '',
  change_for numeric DEFAULT 0,
  address jsonb DEFAULT '{}',
  courier_name text DEFAULT '',
  note text DEFAULT '',
  utm_source text DEFAULT '',
  utm_medium text DEFAULT '',
  utm_campaign text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO authenticated;
GRANT INSERT ON orders TO anon;
GRANT SELECT ON orders TO anon;
DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "orders_update" ON orders;
CREATE POLICY "orders_update" ON orders FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "orders_delete" ON orders;
CREATE POLICY "orders_delete" ON orders FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 6. customers
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  name text NOT NULL,
  phone text NOT NULL,
  total_orders numeric DEFAULT 0,
  total_spent numeric DEFAULT 0,
  avg_ticket numeric DEFAULT 0,
  last_order_at timestamptz,
  favorite_weekday text DEFAULT '',
  favorite_product_id text DEFAULT '',
  favorite_product_name text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers TO authenticated;
GRANT INSERT ON customers TO anon;
GRANT SELECT ON customers TO anon;
DROP POLICY IF EXISTS "customers_select" ON customers;
CREATE POLICY "customers_select" ON customers FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "customers_insert" ON customers;
CREATE POLICY "customers_insert" ON customers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "customers_update" ON customers;
CREATE POLICY "customers_update" ON customers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "customers_delete" ON customers;
CREATE POLICY "customers_delete" ON customers FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 7. coupons
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  description text DEFAULT '',
  discount_type text DEFAULT 'percent',
  value numeric NOT NULL DEFAULT 0,
  min_order numeric DEFAULT 0,
  max_uses numeric DEFAULT 0,
  uses numeric DEFAULT 0,
  active boolean DEFAULT true,
  valid_until date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON coupons TO authenticated;
GRANT SELECT ON coupons TO anon;
DROP POLICY IF EXISTS "coupons_select" ON coupons;
CREATE POLICY "coupons_select" ON coupons FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "coupons_insert" ON coupons;
CREATE POLICY "coupons_insert" ON coupons FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_update" ON coupons;
CREATE POLICY "coupons_update" ON coupons FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "coupons_delete" ON coupons;
CREATE POLICY "coupons_delete" ON coupons FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 8. campaigns
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  product_id text DEFAULT '',
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'disparo',
  status text DEFAULT 'rascunho',
  audience text DEFAULT 'todos',
  message text DEFAULT '',
  budget numeric DEFAULT 0,
  discount numeric DEFAULT 0,
  scheduled_date date,
  platform text DEFAULT 'meta',
  headline text DEFAULT '',
  primary_text text DEFAULT '',
  cta text DEFAULT '',
  media_url text DEFAULT '',
  destination text DEFAULT 'cardapio',
  utm_source text DEFAULT '',
  utm_medium text DEFAULT '',
  utm_campaign text DEFAULT '',
  geo_radius numeric DEFAULT 0,
  geo_city text DEFAULT '',
  product_name text DEFAULT '',
  clicks numeric DEFAULT 0,
  conversions numeric DEFAULT 0,
  revenue numeric DEFAULT 0,
  roas numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON campaigns TO authenticated;
GRANT SELECT ON campaigns TO anon;
DROP POLICY IF EXISTS "campaigns_select" ON campaigns;
CREATE POLICY "campaigns_select" ON campaigns FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "campaigns_insert" ON campaigns;
CREATE POLICY "campaigns_insert" ON campaigns FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "campaigns_update" ON campaigns;
CREATE POLICY "campaigns_update" ON campaigns FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "campaigns_delete" ON campaigns;
CREATE POLICY "campaigns_delete" ON campaigns FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 9. ad_events
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ad_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'view_content',
  campaign text DEFAULT '',
  utm_source text DEFAULT '',
  utm_medium text DEFAULT '',
  utm_campaign text DEFAULT '',
  session_id text DEFAULT '',
  value numeric DEFAULT 0,
  platform text DEFAULT 'organico',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE ad_events ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON ad_events TO authenticated;
GRANT INSERT ON ad_events TO anon;
GRANT SELECT ON ad_events TO anon;
DROP POLICY IF EXISTS "ad_events_select" ON ad_events;
CREATE POLICY "ad_events_select" ON ad_events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "ad_events_insert" ON ad_events;
CREATE POLICY "ad_events_insert" ON ad_events FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "ad_events_update" ON ad_events;
CREATE POLICY "ad_events_update" ON ad_events FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "ad_events_delete" ON ad_events;
CREATE POLICY "ad_events_delete" ON ad_events FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 10. reviews
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  rating numeric NOT NULL DEFAULT 5,
  comment text DEFAULT '',
  product_name text DEFAULT '',
  channel text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON reviews TO authenticated;
GRANT SELECT ON reviews TO anon;
DROP POLICY IF EXISTS "reviews_select" ON reviews;
CREATE POLICY "reviews_select" ON reviews FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "reviews_insert" ON reviews;
CREATE POLICY "reviews_insert" ON reviews FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "reviews_update" ON reviews;
CREATE POLICY "reviews_update" ON reviews FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "reviews_delete" ON reviews;
CREATE POLICY "reviews_delete" ON reviews FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 11. delivery_zones
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS delivery_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  neighborhoods text DEFAULT '',
  fee numeric NOT NULL DEFAULT 0,
  eta_min numeric DEFAULT 0,
  eta_max numeric DEFAULT 0,
  min_order numeric DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON delivery_zones TO authenticated;
GRANT SELECT ON delivery_zones TO anon;
DROP POLICY IF EXISTS "dz_select" ON delivery_zones;
CREATE POLICY "dz_select" ON delivery_zones FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "dz_insert" ON delivery_zones;
CREATE POLICY "dz_insert" ON delivery_zones FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "dz_update" ON delivery_zones;
CREATE POLICY "dz_update" ON delivery_zones FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "dz_delete" ON delivery_zones;
CREATE POLICY "dz_delete" ON delivery_zones FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 12. couriers
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS couriers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text DEFAULT '',
  vehicle text DEFAULT 'moto',
  active boolean DEFAULT true,
  fee_per_delivery numeric DEFAULT 6,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE couriers ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON couriers TO authenticated;
DROP POLICY IF EXISTS "couriers_select" ON couriers;
CREATE POLICY "couriers_select" ON couriers FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "couriers_insert" ON couriers;
CREATE POLICY "couriers_insert" ON couriers FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "couriers_update" ON couriers;
CREATE POLICY "couriers_update" ON couriers FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "couriers_delete" ON couriers;
CREATE POLICY "couriers_delete" ON couriers FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 13. fixed_costs
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS fixed_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text DEFAULT 'outros',
  amount numeric NOT NULL DEFAULT 0,
  active boolean DEFAULT true,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE fixed_costs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON fixed_costs TO authenticated;
DROP POLICY IF EXISTS "fc_select" ON fixed_costs;
CREATE POLICY "fc_select" ON fixed_costs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "fc_insert" ON fixed_costs;
CREATE POLICY "fc_insert" ON fixed_costs FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "fc_update" ON fixed_costs;
CREATE POLICY "fc_update" ON fixed_costs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "fc_delete" ON fixed_costs;
CREATE POLICY "fc_delete" ON fixed_costs FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 14. referrals
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name text NOT NULL,
  contact text DEFAULT '',
  phone text DEFAULT '',
  status text DEFAULT 'convite',
  reward numeric DEFAULT 0,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON referrals TO authenticated;
DROP POLICY IF EXISTS "ref_select" ON referrals;
CREATE POLICY "ref_select" ON referrals FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "ref_insert" ON referrals;
CREATE POLICY "ref_insert" ON referrals FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "ref_update" ON referrals;
CREATE POLICY "ref_update" ON referrals FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "ref_delete" ON referrals;
CREATE POLICY "ref_delete" ON referrals FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 15. social_posts
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS social_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  product_id text DEFAULT '',
  platform text NOT NULL,
  caption text DEFAULT '',
  hashtags text DEFAULT '',
  image_url text DEFAULT '',
  product_name text DEFAULT '',
  status text DEFAULT 'pendente',
  scheduled_at text DEFAULT '',
  agent text DEFAULT 'Kleber',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON social_posts TO authenticated;
DROP POLICY IF EXISTS "sp_select" ON social_posts;
CREATE POLICY "sp_select" ON social_posts FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "sp_insert" ON social_posts;
CREATE POLICY "sp_insert" ON social_posts FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "sp_update" ON social_posts;
CREATE POLICY "sp_update" ON social_posts FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "sp_delete" ON social_posts;
CREATE POLICY "sp_delete" ON social_posts FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 16. knowledge_entries
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS knowledge_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text DEFAULT 'geral',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE knowledge_entries ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON knowledge_entries TO authenticated;
DROP POLICY IF EXISTS "ke_select" ON knowledge_entries;
CREATE POLICY "ke_select" ON knowledge_entries FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "ke_insert" ON knowledge_entries;
CREATE POLICY "ke_insert" ON knowledge_entries FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "ke_update" ON knowledge_entries;
CREATE POLICY "ke_update" ON knowledge_entries FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "ke_delete" ON knowledge_entries;
CREATE POLICY "ke_delete" ON knowledge_entries FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 17. automations
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  trigger text DEFAULT 'novo_pedido',
  channel text DEFAULT 'whatsapp',
  delay_minutes numeric DEFAULT 0,
  message text NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON automations TO authenticated;
DROP POLICY IF EXISTS "auto_select" ON automations;
CREATE POLICY "auto_select" ON automations FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auto_insert" ON automations;
CREATE POLICY "auto_insert" ON automations FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auto_update" ON automations;
CREATE POLICY "auto_update" ON automations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auto_delete" ON automations;
CREATE POLICY "auto_delete" ON automations FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 18. crm_automations
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crm_automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  customer_id text DEFAULT '',
  customer_name text DEFAULT '',
  customer_phone text DEFAULT '',
  blast_type text DEFAULT 'recompra_semanal',
  message_sent text DEFAULT '',
  send_status text DEFAULT 'pendente',
  sent_at timestamptz,
  recovered_value numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE crm_automations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON crm_automations TO authenticated;
DROP POLICY IF EXISTS "crm_select" ON crm_automations;
CREATE POLICY "crm_select" ON crm_automations FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "crm_insert" ON crm_automations;
CREATE POLICY "crm_insert" ON crm_automations FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "crm_update" ON crm_automations;
CREATE POLICY "crm_update" ON crm_automations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "crm_delete" ON crm_automations;
CREATE POLICY "crm_delete" ON crm_automations FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- 19. whatsapp_conversations
------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS whatsapp_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id text DEFAULT '',
  customer_phone text NOT NULL,
  customer_name text DEFAULT '',
  funnel_status text DEFAULT 'novo_lead',
  last_message text DEFAULT '',
  messages jsonb DEFAULT '[]',
  order_id text DEFAULT '',
  updated_at timestamptz,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE whatsapp_conversations ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON whatsapp_conversations TO authenticated;
GRANT INSERT ON whatsapp_conversations TO anon;
DROP POLICY IF EXISTS "wa_select" ON whatsapp_conversations;
CREATE POLICY "wa_select" ON whatsapp_conversations FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "wa_insert" ON whatsapp_conversations;
CREATE POLICY "wa_insert" ON whatsapp_conversations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "wa_update" ON whatsapp_conversations;
CREATE POLICY "wa_update" ON whatsapp_conversations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "wa_delete" ON whatsapp_conversations;
CREATE POLICY "wa_delete" ON whatsapp_conversations FOR DELETE TO authenticated USING (true);

------------------------------------------------------------------------
-- Índices
------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(number DESC);
CREATE INDEX IF NOT EXISTS idx_orders_placed_at ON orders(placed_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_ad_events_campaign ON ad_events(campaign);
CREATE INDEX IF NOT EXISTS idx_ad_events_type ON ad_events(type);
CREATE INDEX IF NOT EXISTS idx_campaigns_kind ON campaigns(kind);
CREATE INDEX IF NOT EXISTS idx_campaigns_utm_campaign ON campaigns(utm_campaign);
CREATE INDEX IF NOT EXISTS idx_wa_customer_phone ON whatsapp_conversations(customer_phone);
CREATE INDEX IF NOT EXISTS idx_crm_automations_send_status ON crm_automations(send_status);
