import { supabaseServer } from "@/api/supabaseServer";
import { TABLE_BY_ENTITY } from "@/api/entityApi";

const callAiCore = async (action, params = {}) => {
  const baseUrl = String(supabaseServer.supabaseUrl || "").replace(/\/$/, "");
  const anonKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.SUPABASE_ANON_KEY ||
    supabaseServer.supabaseKey ||
    "";

  const headers = { "Content-Type": "application/json" };
  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }

  const endpoint = `${baseUrl}/functions/v1/ai-core`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      action,
      prompt: params.prompt || params.text || "",
      response_json_schema: params.response_json_schema,
      voice: params.voice,
    }),
  });

  const rawText = await res.text();
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`Resposta inválida de ${endpoint} (HTTP ${res.status}): ${rawText.slice(0, 120)}`);
  }

  if (!res.ok || data?.error) {
    throw new Error(data?.error || `Erro HTTP ${res.status}`);
  }
  return data;
};

const serverEntities = Object.fromEntries(
  Object.keys(TABLE_BY_ENTITY).map((name) => {
    const table = TABLE_BY_ENTITY[name];
    return [
      name,
      {
        list: async (sort, limit) => {
          let q = supabaseServer.from(table).select("*");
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
          let q = supabaseServer.from(table).select("*");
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
        count: async (match) => {
          let q = supabaseServer.from(table).select("*", { count: "exact", head: true });
          if (match) {
            const filters = {};
            for (const [k, v] of Object.entries(match)) filters[k.replace(/([A-Z])/g, "_$1").toLowerCase()] = v;
            q = q.match(filters);
          }
          const { count, error } = await q;
          if (error) throw error;
          return count || 0;
        },
        get: async (id) => {
          const { data, error } = await supabaseServer.from(table).select("*").eq("id", id).maybeSingle();
          if (error) throw error;
          return data;
        },
        create: async (payload) => {
          const { data, error } = await supabaseServer.from(table).insert(payload).select("*").single();
          if (error) throw error;
          return data;
        },
        update: async (id, patch) => {
          const { data, error } = await supabaseServer.from(table).update(patch).eq("id", id).select("*").single();
          if (error) throw error;
          return data;
        },
        remove: async (id) => {
          const { error } = await supabaseServer.from(table).delete().eq("id", id);
          if (error) throw error;
          return true;
        },
        bulkUpdate: async (rows) => {
          if (!rows?.length) return [];
          const results = [];
          for (const row of rows) {
            const { id, ...patch } = row;
            const { data, error } = await supabaseServer.from(table).update(patch).eq("id", id).select("*").single();
            if (error) throw error;
            results.push(data);
          }
          return results;
        },
      },
    ];
  }),
);

const integrations = {
  Core: {
    InvokeLLM: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      const res = await callAiCore("InvokeLLM", payload);
      return res?.result ?? "";
    },
    GenerateImage: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      const res = await callAiCore("GenerateImage", payload);
      return { url: res?.url || "" };
    },
    GenerateSpeech: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      const res = await callAiCore("GenerateSpeech", payload);
      return { url: res?.url || "" };
    },
  },
};

const asServiceRole = {
  entities: serverEntities,
  integrations,
  aiGateway: { connection: () => ({ baseURL: "", token: "", headers: {} }) },
};

export const serverBase44 = { entities: serverEntities, asServiceRole, integrations };
export default serverBase44;
