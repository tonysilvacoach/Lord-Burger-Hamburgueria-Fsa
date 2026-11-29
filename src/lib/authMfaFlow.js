import { supabase } from "@/api/supabaseClient";
import { mfaSession, loadSignInOptions, resumeMfa, signInToManageMfa } from "@/lib/authMfa";

// Re-export so existing imports from authMfaFlow keep resolving.
export { mfaSession, loadSignInOptions, resumeMfa, signInToManageMfa };

const appId = () => "supabase";

function authPath(suffix) {
  return `/api/apps/${appId()}/auth/${suffix}`;
}

async function post(suffix, body, token) {
  const response = await fetch(authPath(suffix), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || result.detail || "Unable to sign in");
  return result;
}

export async function loginWithMfa(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return { access_token: data.session?.access_token };
}

export async function continueMfa(result, returnTo) {
  // MFA is not supported in the Supabase migration; sign in directly.
  if (typeof window !== "undefined") window.location.href = returnTo || "/";
}

export async function loginWithSocial(provider, returnTo) {
  const { supabase } = await import("@/api/supabaseClient");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: returnTo || window.location.origin },
  });
  if (error) throw new Error(error.message);
  return data;
}

export function loginWithGoogle(returnTo) {
  return loginWithSocial("google", returnTo);
}

export async function signInWithProvider(provider, returnTo, { manage = false } = {}) {
  return loginWithSocial(provider, returnTo);
}

export function finishSignIn(accessToken, returnTo) {
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("popup") === "1" && window.opener) {
    window.opener.postMessage({ access_token: accessToken }, window.location.origin);
    window.close();
    return;
  }
  if (typeof window !== "undefined") window.location.href = returnTo;
}
