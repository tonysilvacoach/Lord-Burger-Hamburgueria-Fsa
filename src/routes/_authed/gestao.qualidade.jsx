import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Star, Timer, TrendingUp } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import useReportData from "@/hooks/useReportData";
import { clientStats, reviewStats, summarize, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/gestao/qualidade")({
  head: () => ({ meta: [{ title: "Gestão · Qualidade" }] }),
  component: QualityPage,
});

function QualityPage() {
  const { orders, reviews, loading } = useReportData();

  const data = useMemo(() => {
    const period = withinPeriod(orders, 30);
    const summary = summarize(period);
    const stats = reviewStats(reviews);
    const clients = clientStats(orders);
    const returning = clients.filter((client) => client.orders > 1).length;
    const completion = summary.count ? (summary.done / summary.count) * 100 : 0;
    const recompra = clients.length ? (returning / clients.length) * 100 : 0;
    const rating = (stats.average / 5) * 100;
    return {
      stats,
      completion,
      recompra,
      score: Math.round(rating * 0.5 + completion * 0.3 + recompra * 0.2),
      rating,
    };
  }, [orders, reviews]);

  const bars = [
    { label: "Avaliação dos clientes", value: data.rating, hint: `${data.stats.average.toFixed(1)} de 5` },
    { label: "Pedidos concluídos", value: data.completion, hint: "nos últimos 30 dias" },
    { label: "Clientes que voltaram", value: data.recompra, hint: "mais de um pedido" },
  ];

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <StatCard label="Nota de qualidade" value={loading ? "—" : `${data.score}/100`} hint="operacional" icon={TrendingUp} tone="emerald" />
        <StatCard label="Avaliação média" value={loading ? "—" : data.stats.average.toFixed(1)} hint={`${data.stats.count} avaliações`} icon={Star} tone="primary" />
        <StatCard
          label="Pedidos concluídos"
          value={loading ? "—" : `${Math.round(data.completion)}%`}
          hint="dos pedidos dos últimos 30 dias"
          icon={Timer}
          tone="sky"
        />
      </div>

      <SectionCard title="Como a nota é calculada" description="Avaliações, conclusão de pedidos e recompra">
        <div className="space-y-4">
          {bars.map((bar) => (
            <div key={bar.label}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[12.5px] font-semibold text-slate-700">{bar.label}</p>
                <span className="text-[11.5px] text-slate-500">
                  {Math.round(bar.value)}% · {bar.hint}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                  style={{ width: `${Math.min(100, Math.round(bar.value))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Últimos feedbacks" description="O que os clientes estão dizendo">
        {reviews.length === 0 ? (
          <p className="text-[12.5px] text-slate-400">Nenhuma avaliação recebida ainda.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.slice(0, 6).map((review) => (
              <div key={review.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-slate-800">{review.customer_name}</p>
                  <p className="truncate text-[11.5px] text-slate-500">{review.comment || "Sem comentário"}</p>
                </div>
                <span className="shrink-0 text-[12px] font-bold text-amber-500">{review.rating}★</span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}