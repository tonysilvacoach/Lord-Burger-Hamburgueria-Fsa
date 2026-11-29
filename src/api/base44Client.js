import { supabase } from "@/api/supabaseClient";
import { entities } from "@/api/entityApi";

const invokeAiCore = async (action, params = {}) => {
  const { data, error } = await supabase.functions.invoke("ai-core", {
    body: { action, ...params },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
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

    const { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("id", session.user.id)
      .maybeSingle();

    if (!profile) {
      return { id: session.user.id, email: session.user.email, role: "admin" };
    }
    return { ...profile, id: session.user.id, email: session.user.email };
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
      const res = await invokeAiCore("InvokeLLM", payload);
      return res?.result ?? "";
    },
    GenerateImage: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      const res = await invokeAiCore("GenerateImage", payload);
      return { url: res?.url || "" };
    },
    GenerateSpeech: async (params) => {
      const payload = typeof params === "string" ? { prompt: params } : params;
      const res = await invokeAiCore("GenerateSpeech", payload);
      return { url: res?.url || "" };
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
