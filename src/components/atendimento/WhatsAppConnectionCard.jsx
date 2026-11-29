import { useState } from "react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function WhatsAppConnectionCard({ form, set, save }) {
  const [saving, setSaving] = useState(false);
  const number = (form.ai_whatsapp_number || "").trim();

  const saveNumber = async () => {
    setSaving(true);
    try {
      await save({ ai_whatsapp_number: number });
      toast.success(number ? "Número salvo — conexão pendente" : "Número removido");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SectionCard title="Conexão com WhatsApp" description="Número que a Vick usa para atender os clientes">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <div className="pr-3">
            <p className="text-[12.5px] font-semibold text-slate-800">Status da conexão</p>
            <p className="text-[11px] text-slate-400">
              {number ? "Número salvo · aguardando conexão" : "Aguardando conexão"}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold",
              number
                ? "border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#7A5F14]"
                : "border-slate-200 bg-slate-50 text-slate-500",
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", number ? "bg-[#D4AF37]" : "bg-slate-400")} />
            Desconectado
          </span>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ai-whatsapp">Número do WhatsApp da loja</Label>
          <Input
            id="ai-whatsapp"
            value={form.ai_whatsapp_number || ""}
            onChange={set("ai_whatsapp_number")}
            placeholder="(00) 00000-0000"
          />
          <p className="text-[11px] text-slate-400">
            Deixe em branco por enquanto: adicione e conecte o número da loja quando quiser.
          </p>
        </div>

        <button
          type="button"
          onClick={saveNumber}
          disabled={saving}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#111111] px-3 text-[12px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c] disabled:opacity-60"
        >
          {saving ? "Salvando..." : "Salvar número"}
        </button>
      </div>
    </SectionCard>
  );
}