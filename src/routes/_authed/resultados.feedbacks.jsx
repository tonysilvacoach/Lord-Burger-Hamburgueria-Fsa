import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import useReportData from "@/hooks/useReportData";
import { CHANNELS } from "@/lib/format";
import { formatDateTime, reviewStats } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/resultados/feedbacks")({
  head: () => ({ meta: [{ title: "Resultados · Feedbacks" }] }),
  component: FeedbacksPage,
});

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={cn("h-3.5 w-3.5", value <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200")}
        />
      ))}
    </div>
  );
}

function FeedbacksPage() {
  const { reviews, loading } = useReportData();
  const stats = useMemo(() => reviewStats(reviews), [reviews]);
  const max = Math.max(...stats.distribution.map((item) => item.count), 1);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <SectionCard title="Nota média" description={`${stats.count} avaliações recebidas`}>
        <div className="flex items-end gap-3">
          <span className="font-heading text-4xl font-extrabold tracking-tight text-slate-900">
            {loading ? "—" : stats.average.toFixed(1).replace(".", ",")}
          </span>
          <div className="pb-1.5">
            <Stars rating={Math.round(stats.average)} />
            <p className="mt-1 text-[11.5px] text-slate-400">de 5 estrelas</p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {stats.distribution.map((item) => (
            <div key={item.rating} className="flex items-center gap-2">
              <span className="w-6 text-[11.5px] font-semibold text-slate-500">{item.rating}★</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${(item.count / max) * 100}%` }} />
              </div>
              <span className="w-6 text-right text-[11.5px] text-slate-400">{item.count}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Últimos feedbacks" description="O que os clientes estão dizendo" className="lg:col-span-2">
        {loading && <p className="text-[12.5px] text-slate-400">Carregando feedbacks...</p>}
        {!loading && reviews.length === 0 && <p className="text-[12.5px] text-slate-400">Nenhuma avaliação recebida ainda.</p>}
        <div className="divide-y divide-slate-100">
          {reviews.map((review) => (
            <article key={review.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-semibold text-slate-800">{review.customer_name}</p>
                  <p className="text-[11px] text-slate-400">
                    {review.product_name || "Pedido"} · {CHANNELS[review.channel] || "—"} · {formatDateTime(review.created_date)}
                  </p>
                </div>
                <Stars rating={Number(review.rating || 0)} />
              </div>
              {review.comment && (
                <p className="mt-1.5 text-[12px] leading-relaxed text-slate-600">{review.comment}</p>
              )}
            </article>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}