import { supabaseServer } from "@/api/supabaseServer";
import { entities, TABLE_BY_ENTITY } from "@/api/entityApi";

// Server-side Base44-compatible surface. The server uses the service-role
// Supabase client so it bypasses RLS, matching the old `asServiceRole` behavior.
const serverEntities = Object.fromEntries(
  Object.keys(TABLE_BY_ENTITY).map((name) => {
    const table = TABLE_BY_ENTITY[name];
    const query = supabaseServer.from(table);
    return [
      name,
      {
        list: async (sort, limit) => {
          let q = query.select("*");
          if (sort) {
            const desc = sort.startsWith("-");
            const raw = desc ? sort.slice(1) : sort;
            const col = raw === "created_date" ? "created_at" : raw === "updated_date" ? "updated_at" : raw.replace(/([A-Z])/g, "_$1").toLowerCase();
            q = q.order(col, { ascending: !desc });
          } else {
            q = q.order("created_at", { ascending: false });
          }
          if (limit) q = q.limit(limit);
          const { data, error } = await q;
          if (error) throw error;
          return data || [];
        },
        filter: async (match, sort, limit) => {
          let q = query.select("*");
          if (match) {
            const filters = {};
            for (const [k, v] of Object.entries(match)) filters[k.replace(/([A-Z])/g, "_$1").toLowerCase()] = v;
            q = q.match(filters);
          }
          if (sort) {
            const desc = sort.startsWith("-");
            const raw = desc ? sort.slice(1) : sort;
            const col = raw === "created_date" ? "created_at" : raw === "updated_date" ? "updated_at" : raw.replace(/([A-Z])/g, "_$1").toLowerCase();
            q = q.order(col, { ascending: !desc });
          } else {
            q = q.order("created_at", { ascending: false });
          }
          if (limit) q = q.limit(limit);
          const { data, error } = await q;
          if (error) throw error;
          return data || [];
        },
        get: async (id) => {
          const { data, error } = await query.select("*").eq("id", id).maybeSingle();
          if (error) throw error;
          return data;
        },
        create: async (payload) => {
          const { data, error } = await query.insert(payload).select("*").single();
          if (error) throw error;
          return data;
        },
        update: async (id, patch) => {
          const { data, error } = await query.update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return data;
        },
        remove: async (id) => {
          const { error } = await query.delete().eq("id", id);
          if (error) throw error;
          return true;
        },
        bulkUpdate: async (rows) => {
          if (!rows?.length) return [];
          const results = [];
          for (const row of rows) {
            const { id, ...patch } = row;
            const { data, error } = await query.update(patch).eq("id", id).select("*").single();
            if (error) throw error;
            results.push(data);
          }
          return results;
        },
      },
    ];
  }),
);

// Stub the AI integrations surface used by the app. The old Base44 gateway is
// gone; callers should be wired to a real LLM provider separately.
const integrations = {
  Core: {
    InvokeLLM: async () => "",
    GenerateImage: async () => ({ url: "" }),
    GenerateSpeech: async () => ({ url: "" }),
  },
};

const asServiceRole = {
  entities: serverEntities,
  integrations,
  aiGateway: { connection: () => ({ baseURL: "", token: "", headers: {} }) },
};

export const serverBase44 = { entities: serverEntities, asServiceRole, integrations };
export default serverBase44;
