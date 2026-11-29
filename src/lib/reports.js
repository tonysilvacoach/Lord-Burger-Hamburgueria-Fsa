import { CHANNELS, orderTotal } from "@/lib/format";

export const TZ = "America/Sao_Paulo";

export const PERIODS = [
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
];

export const dayKey = (value) => new Date(value).toLocaleDateString("sv-SE", { timeZone: TZ });

export const shortDay = (key) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

export const formatDateTime = (value) =>
  new Date(value).toLocaleString("pt-BR", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export const withinPeriod = (orders, days, now = Date.now()) => {
  const from = now - days * 86400000;
  return orders.filter((order) => new Date(order.placed_at).getTime() >= from);
};

export const summarize = (orders) => {
  const done = orders.filter((order) => order.status === "concluido");
  const revenue = done.reduce((sum, order) => sum + orderTotal(order), 0);
  return {
    count: orders.length,
    done: done.length,
    revenue,
    ticket: done.length ? revenue / done.length : 0,
    delivery: done.reduce((sum, order) => sum + Number(order.delivery_fee || 0), 0),
  };
};

export const dailySeries = (orders, days, now = Date.now()) =>
  Array.from({ length: days }, (_, index) => {
    const key = dayKey(now - (days - 1 - index) * 86400000);
    const list = orders.filter((order) => dayKey(order.placed_at) === key);
    const done = list.filter((order) => order.status === "concluido");
    return {
      key,
      label: shortDay(key),
      count: list.length,
      done: done.length,
      total: Number(done.reduce((sum, order) => sum + orderTotal(order), 0).toFixed(2)),
    };
  });

export const channelSplit = (orders) =>
  Object.keys(CHANNELS).map((key) => {
    const list = orders.filter((order) => order.channel === key);
    const done = list.filter((order) => order.status === "concluido");
    return {
      key,
      label: CHANNELS[key],
      count: list.length,
      revenue: done.reduce((sum, order) => sum + orderTotal(order), 0),
      share: orders.length ? Math.round((list.length / orders.length) * 100) : 0,
    };
  });

export const productStats = (orders) => {
  const map = new Map();
  orders
    .filter((order) => order.status === "concluido")
    .forEach((order) => {
      (order.items || []).forEach((item) => {
        const entry = map.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
        entry.qty += Number(item.qty || 0);
        entry.revenue += Number(item.unit_price || 0) * Number(item.qty || 0);
        map.set(item.name, entry);
      });
    });

  const list = [...map.values()].sort((a, b) => b.revenue - a.revenue);
  const total = list.reduce((sum, item) => sum + item.revenue, 0);
  return list.map((item) => ({ ...item, share: total ? Math.round((item.revenue / total) * 100) : 0 }));
};

export const SEGMENTS = {
  novo: { label: "Novo", className: "bg-sky-50 text-sky-700" },
  recorrente: { label: "Recorrente", className: "bg-emerald-50 text-emerald-700" },
  inativo: { label: "Inativo", className: "bg-slate-100 text-slate-500" },
};

export const clientStats = (orders, now = Date.now()) => {
  const map = new Map();

  orders.forEach((order) => {
    const key = (order.phone || "").replace(/\D/g, "") || order.customer_name || order.id;
    const time = new Date(order.placed_at).getTime();
    const entry = map.get(key) || {
      key,
      name: order.customer_name,
      phone: order.phone,
      orders: 0,
      spent: 0,
      first: order.placed_at,
      last: order.placed_at,
    };

    entry.orders += 1;
    entry.spent += orderTotal(order);
    entry.name = order.customer_name || entry.name;
    entry.phone = order.phone || entry.phone;
    if (time > new Date(entry.last).getTime()) entry.last = order.placed_at;
    if (time < new Date(entry.first).getTime()) entry.first = order.placed_at;
    map.set(key, entry);
  });

  return [...map.values()]
    .map((client) => {
      const daysSince = Math.floor((now - new Date(client.last).getTime()) / 86400000);
      const segment = client.orders === 1 ? "novo" : daysSince > 30 ? "inativo" : "recorrente";
      return {
        ...client,
        ticket: client.orders ? client.spent / client.orders : 0,
        daysSince,
        segment,
      };
    })
    .sort((a, b) => b.spent - a.spent);
};

export const reviewStats = (reviews) => {
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / count : 0;
  const distribution = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => Number(review.rating) === rating).length,
  }));
  return { count, average, distribution };
};