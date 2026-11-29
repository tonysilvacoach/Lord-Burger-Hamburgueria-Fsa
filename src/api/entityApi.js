import { supabase } from "@/api/supabaseClient";

// Maps Base44 entity names to Supabase table names (snake_case, pluralized).
const TABLE_BY_ENTITY = {
  User: "users",
  Order: "orders",
  Product: "products",
  MenuCategory: "menu_categories",
  Customer: "customers",
  Coupon: "coupons",
  Campaign: "campaigns",
  AdEvent: "ad_events",
  Review: "reviews",
  StoreConfig: "store_configs",
  DeliveryZone: "delivery_zones",
  Courier: "couriers",
  FixedCost: "fixed_costs",
  Referral: "referrals",
  SocialPost: "social_posts",
  KnowledgeEntry: "knowledge_entries",
  Automation: "automations",
  CRMAutomation: "crm_automations",
  WhatsAppConversation: "whatsapp_conversations",
};

// Base44 sorts use the raw field name with a leading "-" for descending.
// Supabase expects the column name (snake_case) with prefixed "-" for desc.
const toSortColumn = (field) => {
  if (!field) return "created_at";
  const desc = field.startsWith("-");
  const raw = desc ? field.slice(1) : field;
  // created_date and updated_date map to created_at/updated_at
  const col =
    raw === "created_date" ? "created_at" : raw === "updated_date" ? "updated_at" : raw.replace(/([A-Z])/g, "_$1").toLowerCase();
  return desc ? `-${col}` : col;
};

const toFilters = (match) => {
  if (!match) return {};
  const out = {};
  for (const [key, value] of Object.entries(match)) {
    const col = key.replace(/([A-Z])/g, "_$1").toLowerCase();
    out[col] = value;
  }
  return out;
};

// Build a query builder for an entity, applying sort and filters.
const buildQuery = (entityName, { sort, limit, match } = {}) => {
  const table = TABLE_BY_ENTITY[entityName];
  if (!table) throw new Error(`Unknown entity: ${entityName}`);
  let query = supabase.from(table).select("*");
  if (match) query = query.match(toFilters(match));
  if (sort) {
    const col = toSortColumn(sort);
    if (col.startsWith("-")) query = query.order(col.slice(1), { ascending: false });
    else query = query.order(col, { ascending: true });
  } else {
    query = query.order("created_at", { ascending: false });
  }
  if (limit) query = query.limit(limit);
  return query;
};

// Create a per-entity API matching the Base44 SDK shape.
const entityApi = (entityName) => ({
  list: async (sort, limit) => {
    const { data, error } = await buildQuery(entityName, { sort, limit });
    if (error) throw error;
    return data || [];
  },

  filter: async (match, sort, limit) => {
    const { data, error } = await buildQuery(entityName, { match, sort, limit });
    if (error) throw error;
    return data || [];
  },

  get: async (id) => {
    const table = TABLE_BY_ENTITY[entityName];
    const { data, error } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  },

  create: async (payload) => {
    const table = TABLE_BY_ENTITY[entityName];
    const { data, error } = await supabase.from(table).insert(payload).select("*").single();
    if (error) throw error;
    return data;
  },

  update: async (id, patch) => {
    const table = TABLE_BY_ENTITY[entityName];
    const { data, error } = await supabase.from(table).update(patch).eq("id", id).select("*").single();
    if (error) throw error;
    return data;
  },

  remove: async (id) => {
    const table = TABLE_BY_ENTITY[entityName];
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) throw error;
    return true;
  },

  bulkUpdate: async (rows) => {
    if (!rows?.length) return [];
    const table = TABLE_BY_ENTITY[entityName];
    const results = [];
    for (const row of rows) {
      const { id, ...patch } = row;
      const { data, error } = await supabase.from(table).update(patch).eq("id", id).select("*").single();
      if (error) throw error;
      results.push(data);
    }
    return results;
  },

  // Realtime subscription. Returns an unsubscribe function.
  subscribe: (callback) => {
    const table = TABLE_BY_ENTITY[entityName];
    const channel = supabase
      .channel(`public.${table}`)
      .on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
        const event =
          payload.eventType === "INSERT"
            ? { type: "create", id: payload.new?.id, data: payload.new }
            : payload.eventType === "UPDATE"
              ? { type: "update", id: payload.new?.id, data: payload.new }
              : payload.eventType === "DELETE"
                ? { type: "delete", id: payload.old?.id }
                : null;
        if (event) callback(event);
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  },
});

export const entities = Object.fromEntries(Object.keys(TABLE_BY_ENTITY).map((name) => [name, entityApi(name)]));

export { TABLE_BY_ENTITY };
