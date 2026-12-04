import { supabase } from "@/api/supabaseClient";
import { entities } from "@/api/entityApi";

const GEMINI_HOST = "https://" + "generativelanguage" + ".googleapis.com";

const getGeminiKey = () =>
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.GEMINI_API_KEY ||
  "";

const callGeminiClient = async (action, params = {}) => {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    throw new Error("VITE_GEMINI_API_KEY não configurada.");
  }

  const prompt = params.prompt || params.text || "";

  if (action === "InvokeLLM") {
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
    };
    if (params.response_json_schema) {
      body.generationConfig = { responseMimeType: "application/json" };
    }

    const res = await fetch(
      `${GEMINI_HOST}/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "Erro na API Gemini");

    const text = data.candidates?.at(0)?.content?.parts?.at(0)?.text || "";
    return params.response_json_schema ? JSON.parse(text) : text;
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
    const res = await fetch(
      `${GEMINI_HOST}/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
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
    const inlineAudio = data.candidates?.at(0)?.content?.parts?.at(0)?.inlineData;
    const url = inlineAudio?.data
      ? `data:${inlineAudio.mimeType || "audio/wav"};base64,${inlineAudio.data}`
      : "";
    return { url };
  }

  return "";
};

const auth = {
  hasToken: () => {
    if (typeof window === "undefined") return false;
    return !!supabase.auth.getSessionSync?.()?.data?.session || !!sessionStorage.getItem("sb-session");
  },

  me: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data: profile, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", session.user.id)
      .maybeSingle();

    // Fail closed: a missing or unreadable profile never grants admin access.
    if (error || !profile?.role) return null;
    return { ...profile, id: session.user.id, email: session.user.email, role: profile.role };
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  register: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;
    return data;
  },

  setToken: (accessToken) => {
    if (typeof window !== "undefined" && accessToken) {
      sessionStorage.setItem("sb-session", accessToken);
    }
  },

  logout: async (redirectUrl) => {
    await supabase.auth.signOut();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("sb-session");
      if (redirectUrl) window.location.href = redirectUrl;
    }
  },

  redirectToLogin: (returnTo) => {
    if (typeof window === "undefined") return;
    const params = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";
    window.location.href = `/login${params}`;
  },
};

const integrations = {
  Core: {
    InvokeLLM: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      return await callGeminiClient("InvokeLLM", payload);
    },
    GenerateImage: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      return await callGeminiClient("GenerateImage", payload);
    },
    GenerateSpeech: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      return await callGeminiClient("GenerateSpeech", payload);
    },
  },
};

export const base44 = { entities, auth, integrations };

const asServiceRole = {
  entities,
  integrations,
  aiGateway: { connection: () => ({ baseURL: "", token: "", headers: {} }) },
};

base44.asServiceRole = asServiceRole;

export default base44;
