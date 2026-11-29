import { useState } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import useStoreConfig from "@/lib/storeConfig";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const WEEK_DAYS = [
  { value: "seg", label: "Seg" },
  { value: "ter", label: "Ter" },
  { value: "qua", label: "Qua" },
  { value: "qui", label: "Qui" },
  { value: "sex", label: "Sex" },
  { value: "sab", label: "Sáb" },
  { value: "dom", label: "Dom" },
];

export default function ConfigForm({ title, description, fields, children, action }) {
  const { config, save } = useStoreConfig();
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);

  const valueOf = (field) => {
    if (field.key in draft) return draft[field.key];
    const stored = config?.[field.key];
    if (field.type === "switch") return stored === undefined ? Boolean(field.default) : Boolean(stored);
    if (field.type === "days") return Array.isArray(stored) ? stored : field.default || WEEK_DAYS.map((day) => day.value);
    return stored === undefined || stored === null ? field.default ?? "" : String(stored);
  };

  const set = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    const payload = {};
    fields.forEach((field) => {
      const value = valueOf(field);
      if (field.type === "switch") payload[field.key] = Boolean(value);
      else if (field.type === "number") payload[field.key] = Number(String(value).replace(",", ".")) || 0;
      else if (field.type === "days") payload[field.key] = value;
      else payload[field.key] = value;
    });
    setSaving(true);
    try {
      await save(payload);
      setDraft({});
      toast.success("Alterações salvas");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard title={title} description={description} action={action}>
      <form onSubmit={submit} className="space-y-3.5">
        {fields.map((field) => {
          const value = valueOf(field);

          if (field.type === "switch") {
            return (
              <div
                key={field.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5"
              >
                <div className="pr-3">
                  <p className="text-[12.5px] font-semibold text-slate-800">{field.label}</p>
                  {field.hint && <p className="text-[11px] text-slate-400">{field.hint}</p>}
                </div>
                <Switch checked={value} onCheckedChange={(next) => set(field.key, next)} />
              </div>
            );
          }

          if (field.type === "days") {
            return (
              <div key={field.key} className="space-y-1.5">
                <Label>{field.label}</Label>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK_DAYS.map((day) => {
                    const selected = value.includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() =>
                          set(
                            field.key,
                            selected ? value.filter((item) => item !== day.value) : [...value, day.value],
                          )
                        }
                        className={cn(
                          "h-8 rounded-lg border px-3 text-[12px] font-semibold transition",
                          selected
                            ? "border-primary/40 bg-orange-50 text-orange-600"
                            : "border-border text-slate-500 hover:bg-slate-50",
                        )}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
                {field.hint && <p className="text-[11px] text-slate-400">{field.hint}</p>}
              </div>
            );
          }

          if (field.type === "select") {
            return (
              <div key={field.key} className="space-y-1.5">
                <Label>{field.label}</Label>
                <Select value={value} onValueChange={(next) => set(field.key, next)}>
                  <SelectTrigger>
                    <SelectValue placeholder={field.placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options || []).map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {field.hint && <p className="text-[11px] text-slate-400">{field.hint}</p>}
              </div>
            );
          }

          return (
            <div key={field.key} className="space-y-1.5">
              <Label htmlFor={field.key}>{field.label}</Label>
              <Input
                id={field.key}
                type={field.type === "number" ? "number" : field.type === "time" ? "time" : "text"}
                value={value}
                onChange={(event) => set(field.key, event.target.value)}
                placeholder={field.placeholder}
                inputMode={field.type === "number" ? "decimal" : undefined}
              />
              {field.hint && <p className="text-[11px] text-slate-400">{field.hint}</p>}
            </div>
          );
        })}

        {children}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-primary-foreground shadow-sm shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Salvando..." : "Salvar alterações"}
        </button>
      </form>
    </SectionCard>
  );
}