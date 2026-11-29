const isBrowser = typeof window !== "undefined";

const isClearAccessTokenRequested = () =>
  isBrowser && new URLSearchParams(window.location.search).get("clear_access_token") === "true";

const clearStoredAccessToken = () => {
  window.localStorage.removeItem("base44_access_token");
  window.localStorage.removeItem("token");
  sessionStorage.removeItem("sb-session");
};

export function getAppParams() {
  if (isBrowser && isClearAccessTokenRequested()) clearStoredAccessToken();
  return {
    appId: import.meta.env.VITE_BASE44_APP_ID || "supabase",
    token: isBrowser ? sessionStorage.getItem("sb-session") : null,
    functionsVersion: null,
    appBaseUrl: import.meta.env.VITE_BASE44_APP_BASE_URL || "",
  };
}
