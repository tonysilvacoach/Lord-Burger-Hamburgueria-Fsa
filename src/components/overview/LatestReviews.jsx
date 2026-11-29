import { Star } from "lucide-react";
import { CHANNELS, formatElapsed, initials, minutesSince } from "@/lib/format";
import { cn } from "@/lib/utils";

function Stars({ rating = 0 }) {
  return (
    <span className="flex shrink-0 items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(
            "h-3 w-3",
            index < Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200",
          )}
        />
      ))}
    </span>
  );
}

export default function LatestReviews({ items = [] }) {
  if (items.length === 0) {
    return <p className="text-[12.5px] text-slate-400">Nenhuma avaliação recebida ainda.</p>;
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((review) => {
        const mins = minutesSince(review.created_date);
        return (
          <div key={review.id} className="flex gap-2.5 py-3 first:pt-0 last:pb-0">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-900 text-[10.5px] font-bold text-white">
              {initials(review.customer_name || "Cliente")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[12.5px] font-semibold text-slate-800">{review.customer_name}</p>
                <Stars rating={review.rating} />
              </div>
              <p className="mt-1 text-[12px] leading-snug text-slate-500">{review.comment}</p>
              <p className="mt-1 text-[10.5px] text-slate-400">
                {review.product_name || "Pedido"}
                {review.channel ? ` · ${CHANNELS[review.channel] || ""}` : ""} ·{" "}
                {mins < 1 ? "agora" : `há ${formatElapsed(mins)}`}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}