import { supabase } from "@/api/supabaseClient";

const appId = () => "supabase";
const PKCE_KEY = () => `app-mfa-pkce:${appId()}`;

export class MfaError extends Error {
  constructor(message, status, retryAfter) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
  get mustSignInAgain() {
    return this.status === 401;
  }
}

// MFA is not available in the Supabase migration yet. These stubs keep the
// existing UI compiling; callers should be wired to Supabase Auth MFA (TOTP)
// when needed.
export function mfaSession() {
  return {
    verify: async () => { throw new MfaError("MFA não configurado", 401); },
    sendSignInCode: async () => {},
    setupAuthenticator: async () => {},
    confirmAuthenticator: async () => {},
    sendPhoneCode: async () => {},
    confirmPhone: async () => {},
    status: async () => ({ enabled: false, methods: [] }),
    sendProofCode: async () => {},
    removeMethod: async () => {},
    forgetDevices: async () => {},
  };
}

export async function signInToManageMfa() {
  throw new MfaError("MFA não configurado", 401);
}

export async function loginWithMfa(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new MfaError(error.message, 401);
  return { access_token: data.session?.access_token };
}

export function resumeMfa() {
  return Promise.resolve(null);
}

export async function loadSignInOptions() {
  return { auth_config: { mfa_policy: "optional" } };
}

export async function signInWithProvider(provider, returnTo, { manage = false } = {}) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: returnTo || window.location.origin },
  });
  if (error) throw new MfaError(error.message, 401);
  return data;
}

export function finishSignIn(accessToken, returnTo) {
  if (new URLSearchParams(window.location.search).get("popup") === "1" && window.opener) {
    window.opener.postMessage({ access_token: accessToken }, window.location.origin);
    window.close();
    return;
  }
  window.location.href = returnTo;
}
