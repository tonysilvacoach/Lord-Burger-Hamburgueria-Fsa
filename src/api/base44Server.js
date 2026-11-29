import { supabaseServer } from "@/api/supabaseServer";
import { TABLE_BY_ENTITY } from "@/api/entityApi";

const GEMINI_HOST = "https://" + "generativelanguage" + ".googleapis.com";

const getGeminiKey = () =>
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.GEMINI_API_KEY ||
  (typeof process !== "undefined" ? process.env?.VITE_GEMINI_API_KEY || process.env?.GEMINI_API_KEY : "") ||
  "";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Prioriza os modelos mais inteligentes (Flash completo / Pro) e mantém o Lite apenas como reserva rápida
let cachedModels = null;
const getSmartModels = async (apiKey) => {
  if (cachedModels?.length) return cachedModels;
  try {
    const res = await fetch(`${GEMINI_HOST}/v1beta/models?key=${apiKey}`);
    const data = await res.json();
    const all = (data.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => m.name.replace("models/", ""))
      .filter(
        (n) =>
          n.startsWith("gemini-") &&
          !n.includes("tts") &&
          !n.includes("image") &&
          !n.includes("vision") &&
          !n.includes("embedding") &&
          !n.includes("2.0") &&
          !n.includes("1.5") &&
          !n.includes("2.5-flash"),
      );

    // Ordem de inteligência: 1º Flash principal (não-lite), 2º Pro, 3º Lite (backup sem fila)
    all.sort((a, b) => {
      const rank = (s) => {
        if (s.includes("flash") && !s.includes("lite")) return 0;
        if (s.includes("pro")) return 1;
        if (s.includes("lite")) return 2;
        return 3;
      };
      return rank(a) - rank(b);
    });

    if (all.length) {
      cachedModels = all;
      return all;
    }
  } catch (_) {}
  return ["gemini-3.8-flash", "gemini-3.8-pro", "gemini-3.8-flash-lite"];
};

const callGemini = async (action, params = {}) => {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não configurada na Cloudflare.");
  }

  const prompt = params.prompt || params.text || "";

  if (action === "InvokeLLM") {
    const models = await getSmartModels(apiKey);
    const generationConfig = params.response_json_schema
      ? { responseMimeType: "application/json", temperature: 0.4, maxOutputTokens: 2048 }
      : { temperature: 0.65, topP: 0.92, maxOutputTokens: 1024 };

    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig,
    };

    let lastError = "Alta demanda temporária na IA.";
    for (const model of models.slice(0, 5)) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const res = await fetch(
          `${GEMINI_HOST}/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
        );

        const data = await res.json();
        if (res.ok) {
          const parts = data.candidates?.at(0)?.content?.parts || [];
          const text = parts.map((p) => p.text || "").join("").trim();
          if (text) return params.response_json_schema ? JSON.parse(text) : text;
        }

        const msg = data.error?.message || "";
        lastError = `${model}: ${msg}`;
        if (res.status === 404 || msg.includes("no longer available")) break;
        await sleep(600);
      }
    }
    throw new Error(lastError);
  }

  if (action === "GenerateImage") {
    try {
      const res = await fetch(
        `${GEMINI_HOST}/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instances: [{ prompt }], parameters: { sampleCount: 1 } }),
        },
      );
      if (!res.ok) return { url: "" };
      const data = await res.json();
      const b64 = data.predictions?.at(0)?.bytesBase64Encoded;
      return { url: b64 ? `data:image/png;base64,${b64}` : "" };
    } catch (_) {
      return { url: "" };
    }
  }

  if (action === "GenerateSpeech") {
    return { url: "" };
  }

  return "";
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
      return await callGemini("InvokeLLM", payload);
    },
    GenerateImage: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      return await callGemini("GenerateImage", payload);
    },
    GenerateSpeech: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      return await callGemini("GenerateSpeech", payload);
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
