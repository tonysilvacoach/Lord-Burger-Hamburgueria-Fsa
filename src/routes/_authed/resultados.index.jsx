import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Receipt, ShoppingBag, Users, Wallet } from "lucide-react";
import StatCard from "@/components/overview/StatCard";
import RevenueChart from "@/components/overview/RevenueChart";
import SectionCard from "@/components/common/SectionCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { channelSplit, clientStats, dailySeries, productStats, summarize, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/")({
  head: () => ({ meta: [{ title: "Resultados · Resumo" }] }),
  component: ResumoPage,
});

function ResumoPage() {
  const { orders, loading } = useReportData();
  const [days, setDays] = useState(30);

  const stats = useMemo(() => {
    const period = withinPeriod(orders, days);
    return {
      summary: summarize(period),
      series: dailySeries(orders, days),
      channels: channelSplit(period),
      products: productStats(period).slice(0, 5),
      clients: clientStats(orders).length,
    };
  }, [orders, days]);

  const value = (input) => (loading ? "—" : input);
  const maxProduct = Math.max(...stats.products.map((item) => item.qty), 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Faturamento considera apenas pedidos concluídos.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Faturamento"
          value={value(brl(stats.summary.revenue))}
          hint={`últimos ${days} dias`}
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="Pedidos"
          value={value(stats.summary.count)}
          hint={`${stats.summary.done} concluídos`}
          icon={ShoppingBag}
          tone="primary"
        />
        <StatCard
          label="Ticket médio"
          value={value(brl(stats.summary.ticket))}
          hint="por pedido concluído"
          icon={Receipt}
          tone="sky"
        />
        <StatCard
          label="Clientes"
          value={value(stats.clients)}
          hint="na base da loja"
          icon={Users}
          tone="violet"
        />
      </div>

      <SectionCard title="Faturamento por dia" description={`Últimos ${days} dias`}>
        <RevenueChart data={stats.series} />
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Top 5 produtos" description="Por faturamento no período">
          {stats.products.length === 0 ? (
            <p className="text-[12.5px] text-slate-400">Ainda não há itens vendidos neste período.</p>
          ) : (
            <div className="space-y-3">
              {stats.products.map((item, index) => (
                <div key={item.name}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-[12.5px] font-semibold text-slate-700">
                      <span className="mr-1.5 text-slate-300">{index + 1}.</span>
                      {item.name}
                    </p>
                    <span className="shrink-0 text-[12px] font-semibold text-slate-500">{brl(item.revenue)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500"
                      style={{ width: `${Math.round((item.qty / maxProduct) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="De onde vêm os pedidos" description="Mix de canais no período" className="lg:col-span-2">
          <div className="space-y-3">
            {stats.channels.map((channel) => (
              <div key={channel.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[12.5px] font-semibold text-slate-700">{channel.label}</p>
                  <span className="text-[12px] text-slate-500">
                    {channel.count} pedidos · {brl(channel.revenue)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500"
                    style={{ width: `${channel.share}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}