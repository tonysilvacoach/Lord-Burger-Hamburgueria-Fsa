import { PERIODS } from "@/lib/reports";
import { cn } from "@/lib/utils";

export default function PeriodPicker({ value, onChange }) {
  return (
    <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-card">
      {PERIODS.map((period) => (
        <button
          key={period.days}
          type="button"
          onClick={() => onChange(period.days)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors",
            value === period.days ? "bg-orange-50 text-orange-600" : "text-slate-500 hover:bg-slate-50",
          )}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}