import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare, Star } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import useReportData from "@/hooks/useReportData";
import { reviewStats } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/qualidade")({
  head: () => ({ meta: [{ title: "Resultados · Qualidade" }] }),
  component: QualidadeReportPage,
});

function QualidadeReportPage() {
  const { reviews, loading } = useReportData();
  const stats = useMemo(() => reviewStats(reviews), [reviews]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Avaliação média" value={loading ? "—" : stats.average.toFixed(1)} hint="de 5 estrelas" icon={Star} tone="primary" />
        <StatCard label="Avaliações" value={loading ? "—" : stats.count} hint="recebidas no total" icon={MessageSquare} tone="sky" />
        <StatCard
          label="5 estrelas"
          value={loading ? "—" : stats.distribution[0].count}
          hint="clientes muito satisfeitos"
          icon={Star}
          tone="emerald"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Distribuição das notas" description="Todas as avaliações">
          <div className="space-y-2.5">
            {stats.distribution.map((row) => {
              const share = stats.count ? Math.round((row.count / stats.count) * 100) : 0;
              return (
                <div key={row.rating}>
                  <div className="flex items-baseline justify-between gap-3 text-[12px]">
                    <span className="font-semibold text-slate-600">{row.rating} estrelas</span>
                    <span className="text-slate-400">{row.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${share}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard title="Comentários recentes" description="Últimas avaliações dos clientes" className="lg:col-span-2">
          {reviews.length === 0 ? (
            <p className="text-[12.5px] text-slate-400">Nenhuma avaliação recebida ainda.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {reviews.slice(0, 8).map((review) => (
                <div key={review.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12.5px] font-semibold text-slate-800">{review.customer_name}</p>
                    <span className="text-[11.5px] font-bold text-amber-500">{review.rating}★</span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-slate-500">{review.comment || "Sem comentário"}</p>
                  {review.product_name && (
                    <p className="mt-0.5 text-[11px] text-slate-400">Produto: {review.product_name}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}