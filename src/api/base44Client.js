import { supabase } from "@/api/supabaseClient";
import { entities } from "@/api/entityApi";

// Token helpers backed by Supabase's session. The Base44 SDK exposed a
// token-based auth surface; we mirror the methods used by the app using
// Supabase Auth, so existing call sites keep working.
const auth = {
  hasToken: () => {
    if (typeof window === "undefined") return false;
    return !!supabase.auth.getSessionSync?.()?.data?.session || !!sessionStorage.getItem("sb-session");
  },

  // Resolve the current user from the Supabase session. Returns the user row
  // from the `users` table (which holds the Base44-style role), augmented with
  // the auth user id, or null when signed out.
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
      // The user exists in Auth but has no profile row yet.
      return { id: session.user.id, email: session.user.email, role: "user" };
    }
    return { ...profile, id: session.user.id, email: session.user.email };
  },

  setToken: (accessToken) => {
    // Supabase manages its own session; this is a no-op kept for compatibility.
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

export const base44 = { entities, auth };

// Server-side service-role surface used by API routes and server functions.
// In the browser this falls back to the anon client, which is what the app
// used before (the browser never had real service-role access).
const asServiceRole = {
  entities,
  aiGateway: { connection: () => ({ baseURL: "", token: "", headers: {} }) },
  integrations: {
    Core: {
      InvokeLLM: async () => "",
      GenerateImage: async () => ({ url: "" }),
      GenerateSpeech: async () => ({ url: "" }),
    },
  },
};

base44.asServiceRole = asServiceRole;

export default base44;
