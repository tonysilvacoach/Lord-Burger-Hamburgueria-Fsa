export const brl = (value = 0) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value) || 0);

export const minutesSince = (iso, now = Date.now()) => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return 0;
  return Math.max(0, Math.floor((now - time) / 60000));
};

export const formatElapsed = (mins = 0) => {
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest ? `${hours}h ${rest}min` : `${hours}h`;
};

export const STATUS_META = {
  novos: {
    label: "Novos",
    sub: "Em análise",
    dot: "bg-amber-500",
    chip: "bg-amber-50 text-amber-700 ring-amber-200/70",
    column: "bg-amber-400",
  },
  em_preparo: {
    label: "Em Preparo",
    sub: "Na cozinha",
    dot: "bg-sky-500",
    chip: "bg-sky-50 text-sky-700 ring-sky-200/70",
    column: "bg-sky-400",
  },
  pronto: {
    label: "Pronto",
    sub: "Aguardando entrega",
    dot: "bg-teal-500",
    chip: "bg-teal-50 text-teal-700 ring-teal-200/70",
    column: "bg-teal-400",
  },
  saiu_entrega: {
    label: "Saiu para Entrega",
    sub: "A caminho",
    dot: "bg-violet-500",
    chip: "bg-violet-50 text-violet-700 ring-violet-200/70",
    column: "bg-violet-400",
  },
  concluido: {
    label: "Concluídos",
    sub: "Finalizados",
    dot: "bg-emerald-500",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    column: "bg-emerald-400",
  },
};

export const STATUS_KEYS = ["novos", "em_preparo", "pronto", "saiu_entrega", "concluido"];

export const NEXT_ACTION = {
  novos: { label: "Aceitar Pedido", next: "em_preparo" },
  em_preparo: { label: "Marcar Pronto", next: "pronto" },
  pronto: { label: "Despachar", next: "saiu_entrega" },
  saiu_entrega: { label: "Finalizar", next: "concluido" },
};

export const CHANNELS = {
  whatsapp_ia: "WhatsApp IA",
  link_direto: "Link Direto",
  balcao: "Balcão",
};

export const orderSubtotal = (order) =>
  (order?.items || []).reduce((sum, item) => {
    const addons = (item.addons || []).reduce((a, addon) => a + Number(addon.price || 0), 0);
    return sum + (Number(item.unit_price || 0) + addons) * Number(item.qty || 1);
  }, 0);

export const orderTotal = (order) => orderSubtotal(order) + Number(order?.delivery_fee || 0);

export const whatsappLink = (phone = "") => {
  const digits = String(phone).replace(/\D/g, "");
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}`;
};

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();