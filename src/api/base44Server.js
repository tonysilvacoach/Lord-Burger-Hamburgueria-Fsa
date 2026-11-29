import { supabaseServer } from "@/api/supabaseServer";
import { TABLE_BY_ENTITY } from "@/api/entityApi";

const GEMINI_HOST = "https://" + "generativelanguage" + ".googleapis.com";
const TEXT_MODELS = ["gemini-3.8-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro"];

const getGeminiKey = () =>
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.GEMINI_API_KEY ||
  "";

const callGemini = async (action, params = {}) => {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não encontrada nas variáveis da Cloudflare.");
  }

  const prompt = params.prompt || params.text || "";

  if (action === "InvokeLLM") {
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
    };
    if (params.response_json_schema) {
      body.generationConfig = { responseMimeType: "application/json" };
    }

    let lastError = "Erro na API Gemini";
    for (const model of TEXT_MODELS) {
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
        const text = data.candidates?.at(0)?.content?.parts?.at(0)?.text || "";
        return params.response_json_schema ? JSON.parse(text) : text;
      }
      lastError = data.error?.message || lastError;
    }

    throw new Error(lastError);
  }

  if (action === "GenerateImage") {
    const res = await fetch(
      `${GEMINI_HOST}/v1beta/models/imagen-3.0-generate-002:predict?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: { sampleCount: 1 },
        }),
      },
    );

    const data = await res.json();
    const b64 = data.predictions?.at(0)?.bytesBase64Encoded;
    return { url: b64 ? `data:image/png;base64,${b64}` : "" };
  }

  if (action === "GenerateSpeech") {
    for (const model of TEXT_MODELS) {
      const res = await fetch(
        `${GEMINI_HOST}/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Fale de forma simpática em português do Brasil: ${prompt}` }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
              },
            },
          }),
        },
      );

      const data = await res.json();
      if (res.ok) {
        const inlineAudio = data.candidates?.at(0)?.content?.parts?.at(0)?.inlineData;
        const url = inlineAudio?.data
          ? `data:${inlineAudio.mimeType || "audio/wav"};base64,${inlineAudio.data}`
          : "";
        return { url };
      }
    }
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
