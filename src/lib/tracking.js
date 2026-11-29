import { recordAdEvent } from "@/lib/marketing-fns";

const UTM_KEY = "cf_utm";
const SESSION_KEY = "cf_session";

const PIXEL_EVENTS = {
  view_content: "ViewContent",
  add_to_cart: "AddToCart",
  initiate_checkout: "InitiateCheckout",
  purchase: "Purchase",
};

export const slugify = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export const getSessionId = () => {
  if (typeof window === "undefined") return "";
  let id = window.sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export const getUtm = () => {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(UTM_KEY) || "{}");
  } catch {
    return {};
  }
};

export const captureUtm = () => {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const utm = {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    campaign: params.get("utm_campaign") || "",
  };
  if (utm.source || utm.medium || utm.campaign) {
    window.sessionStorage.setItem(UTM_KEY, JSON.stringify(utm));
    return utm;
  }
  return getUtm();
};

const addScript = (id, configure) => {
  if (typeof window === "undefined" || document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  configure(script);
  document.head.appendChild(script);
};

export const initPixels = ({ metaPixelId, ga4Id, gtmId } = {}) => {
  if (typeof window === "undefined") return;

  if (metaPixelId && !window.fbq) {
    addScript("cf-meta-pixel", (script) => {
      script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`;
    });
  }

  if (ga4Id) {
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag() {
        window.dataLayer.push(arguments);
      };
    window.gtag("js", new Date());
    window.gtag("config", ga4Id);
    addScript("cf-ga4", (script) => {
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
    });
  }

  if (gtmId) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    addScript("cf-gtm", (script) => {
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    });
  }
};

export const firePixelEvent = (type, params = {}) => {
  if (typeof window === "undefined") return;
  const name = PIXEL_EVENTS[type] || type;
  window.fbq?.("track", name, params);
  window.gtag?.("event", name, params);
  window.dataLayer?.push({ event: name, ...params });
};

// Dispara o evento no pixel e registra no banco para ROAS/CPA.
// O rastreamento nunca pode impedir a loja de vender.
export const trackFunnel = async (type, { value = 0 } = {}) => {
  const utm = getUtm();
  firePixelEvent(type, { value, currency: "BRL" });
  try {
    await recordAdEvent({
      data: {
        type,
        campaign: utm.campaign || "",
        utm_source: utm.source || "",
        utm_medium: utm.medium || "",
        utm_campaign: utm.campaign || "",
        session_id: getSessionId(),
        value,
      },
    });
  } catch {
    // sem rastreamento a loja continua funcionando
  }
};