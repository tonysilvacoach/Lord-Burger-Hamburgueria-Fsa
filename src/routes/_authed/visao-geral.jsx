import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, CheckCircle2, Clock, MousePointerClick, Receipt, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useOrders from "@/hooks/useOrders";
import StatCard from "@/components/overview/StatCard";
import HourlyChart from "@/components/overview/HourlyChart";
import TopProducts from "@/components/overview/TopProducts";
import LatestReviews from "@/components/overview/LatestReviews";
import RevenueChart from "@/components/overview/RevenueChart";
import ChannelMix from "@/components/overview/ChannelMix";
import SectionCard from "@/components/common/SectionCard";
import { CHANNELS, brl, formatElapsed, minutesSince, orderTotal } from "@/lib/format";

export const Route = createFileRoute("/_authed/visao-geral")({
  component: OverviewPage,
});

const TZ = "America/Sao_Paulo";
const dayKey = (value) => new Date(value).toLocaleDateString("sv-SE", { timeZone: TZ });
const localHour = (value) =>
  Number(new Date(value).toLocaleString("en-US", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }));
const change = (current, previous) => {
  if (!previous) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

function OverviewPage() {
  const { orders, loading } = useOrders();
  const [reviews, setReviews] = useState([]);
  const now = Date.now();

  useEffect(() => {
    base44.entities.Review.list("-created_date", 5).then(setReviews);
  }, []);

  const stats = useMemo(() => {
    const todayKey = dayKey(now);
    const yesterdayKey = dayKey(now - 86400000);
    const today = orders.filter((order) => dayKey(order.placed_at) === todayKey);
    const yesterday = orders.filter((order) => dayKey(order.placed_at) === yesterdayKey);

    const summarize = (list) => {
      const done = list.filter((order) => order.status === "concluido");
      const revenue = done.reduce((sum, order) => sum + orderTotal(order), 0);
      return {
        revenue,
        done: done.length,
        ticket: done.length ? revenue / done.length : 0,
        conversion: list.length ? (done.length / list.length) * 100 : 0,
      };
    };

    const current = summarize(today);
    const previous = summarize(yesterday);

    const hourly = Array.from({ length: 13 }, (_, index) => index + 11).map((hour) => {
      const list = today.filter((order) => localHour(order.placed_at) === hour);
      return {
        label: `${hour}h`,
        orders: list.length,
        total: Number(list.reduce((sum, order) => sum + orderTotal(order), 0).toFixed(2)),
      };
    });

    const days = Array.from({ length: 7 }).map((_, index) => {
      const key = dayKey(now - (6 - index) * 86400000);
      const total = orders
        .filter((order) => dayKey(order.placed_at) === key && order.status === "concluido")
        .reduce((sum, order) => sum + orderTotal(order), 0);
      return {
        label: new Date(`${key}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
        total: Number(total.toFixed(2)),
      };
    });

    const productMap = new Map();
    today.forEach((order) => {
      (order.items || []).forEach((item) => {
        const entry = productMap.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
        entry.qty += Number(item.qty || 0);
        entry.revenue += Number(item.unit_price || 0) * Number(item.qty || 0);
        productMap.set(item.name, entry);
      });
    });
    const topProducts = [...productMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);

    const channels = Object.keys(CHANNELS).map((key) => {
      const count = today.filter((order) => order.channel === key).length;
      return {
        key,
        label: CHANNELS[key],
        count,
        share: today.length ? Math.round((count / today.length) * 100) : 0,
      };
    });

    const attention = orders
      .filter((order) => ["novos", "em_preparo", "pronto"].includes(order.status))
      .filter((order) => minutesSince(order.placed_at, now) >= 20)
      .sort((a, b) => minutesSince(b.placed_at, now) - minutesSince(a.placed_at, now));

    return { current, previous, hourly, days, topProducts, channels, attention, todayCount: today.length };
  }, [orders, now]);

  return (
    <div className="mx-auto max-w-[1380px] space-y-5 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Faturamento hoje"
          value={loading ? "—" : brl(stats.current.revenue)}
          trend={loading ? undefined : change(stats.current.revenue, stats.previous.revenue)}
          hint="vs. ontem"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="Pedidos concluídos"
          value={loading ? "—" : stats.current.done}
          trend={loading ? undefined : change(stats.current.done, stats.previous.done)}
          hint="vs. ontem"
          icon={CheckCircle2}
          tone="primary"
        />
        <StatCard
          label="Ticket médio"
          value={loading ? "—" : brl(stats.current.ticket)}
          trend={loading ? undefined : change(stats.current.ticket, stats.previous.ticket)}
          hint="vs. ontem"
          icon={Receipt}
          tone="sky"
        />
        <StatCard
          label="Conversão do cardápio"
          value={loading ? "—" : `${stats.current.conversion.toFixed(1).replace(".", ",")}%`}
          trend={loading ? undefined : change(stats.current.conversion, stats.previous.conversion)}
          hint="vs. ontem"
          icon={MousePointerClick}
          tone="violet"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Vendas por hora"
          description={`${stats.todayCount} pedidos recebidos hoje`}
          className="lg:col-span-2"
          bodyClassName="pb-2"
        >
          <HourlyChart data={stats.hourly} />
        </SectionCard>

        <SectionCard title="Top 5 produtos" description="Mais vendidos hoje">
          <TopProducts items={stats.topProducts} />
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Últimas avaliações" description="O que os clientes estão dizendo">
          <LatestReviews items={reviews} />
        </SectionCard>

        <SectionCard
          title="Precisam de atenção"
          description="Pedidos acima de 20 minutos"
          className="lg:col-span-2"
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Abrir gestor <ArrowUpRight className="h-3 w-3" />
            </Link>
          }
        >
          {stats.attention.length === 0 ? (
            <p className="text-[12.5px] text-slate-400">Tudo em dia. Nenhum pedido atrasado agora.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.attention.map((order) => (
                <div key={order.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold text-slate-800">
                      #{order.number} · {order.customer_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {CHANNELS[order.channel]} ·{" "}
                      {order.status === "novos"
                        ? "aguardando aceite"
                        : order.status === "pronto"
                          ? "pronto para entrega"
                          : "em preparo"}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-[11px] font-bold text-red-600">
                    <Clock className="h-3 w-3" />
                    {formatElapsed(minutesSince(order.placed_at, now))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="De onde vêm os pedidos" description="Mix de canais de hoje">
          <ChannelMix data={stats.channels} />
        </SectionCard>

        <SectionCard title="Faturamento dos últimos 7 dias" description="Soma dos pedidos concluídos" className="lg:col-span-2">
          <RevenueChart data={stats.days} />
        </SectionCard>
      </div>
    </div>
  );
}