import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-orange-50 text-orange-600",
  emerald: "bg-emerald-50 text-emerald-600",
  sky: "bg-sky-50 text-sky-600",
  violet: "bg-violet-50 text-violet-600",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "primary", trend }) {
  const hasTrend = typeof trend === "number" && Number.isFinite(trend);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-card transition hover:shadow-soft">
      <div className="flex items-start justify-between">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</p>
        {Icon && (
          <span className={cn("grid h-8 w-8 place-items-center rounded-xl", TONES[tone] ?? TONES.primary)}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {hasTrend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold",
              trend >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600",
            )}
          >
            {trend >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(trend).toFixed(1).replace(".", ",")}%
          </span>
        )}
        {hint && <p className="text-[11.5px] text-slate-400">{hint}</p>}
      </div>
    </div>
  );
}