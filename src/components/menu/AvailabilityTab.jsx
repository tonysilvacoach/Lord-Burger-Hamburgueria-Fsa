import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const DAYS = [
  { value: "seg", label: "Seg" },
  { value: "ter", label: "Ter" },
  { value: "qua", label: "Qua" },
  { value: "qui", label: "Qui" },
  { value: "sex", label: "Sex" },
  { value: "sab", label: "Sáb" },
  { value: "dom", label: "Dom" },
];

export default function AvailabilityTab({ form, onChange }) {
  const days = form.days || [];

  const toggleDay = (value) =>
    onChange("days", days.includes(value) ? days.filter((day) => day !== value) : [...days, value]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-heading text-[13.5px] font-bold text-slate-900">Quando este item aparece</h3>
        <p className="mt-0.5 text-[11.5px] text-slate-400">
          Escolha os dias e a janela de horário em que o produto fica visível no cardápio.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Dias da semana</Label>
        <div className="flex flex-wrap gap-1.5">
          {DAYS.map((day) => {
            const active = days.includes(day.value);
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                className={cn(
                  "h-9 w-12 rounded-xl border text-[12px] font-bold transition",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-white text-slate-500 hover:text-slate-800",
                )}
              >
                {day.label}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400">
          {days.length === 7
            ? "Disponível todos os dias da semana."
            : days.length === 0
              ? "Nenhum dia selecionado — o item não aparecerá no cardápio."
              : `${days.length} dias selecionados.`}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="available-from">Disponível a partir de</Label>
          <input
            id="available-from"
            type="time"
            value={form.available_from || ""}
            onChange={(event) => onChange("available_from", event.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-white px-3 text-[13px] text-slate-800 outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="available-to">Disponível até</Label>
          <input
            id="available-to"
            type="time"
            value={form.available_to || ""}
            onChange={(event) => onChange("available_to", event.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-white px-3 text-[13px] text-slate-800 outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-slate-50/60 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-500">
        Resumo:{" "}
        <span className="font-semibold text-slate-700">
          {days.length === 0 ? "sem dias definidos" : days.map((d) => DAYS.find((x) => x.value === d)?.label).join(", ")}
        </span>
        {form.available_from && form.available_to ? ` · das ${form.available_from} às ${form.available_to}` : " · sem horário definido"}
      </div>
    </div>
  );
}