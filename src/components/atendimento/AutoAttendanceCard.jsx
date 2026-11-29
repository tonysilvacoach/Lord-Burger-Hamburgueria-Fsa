import { Loader2, Mic } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const HOURS = [
  { value: "sempre", label: "Sempre que a loja estiver aberta" },
  { value: "horario", label: "Somente no horário de funcionamento" },
  { value: "24h", label: "24 horas por dia" },
];

const SPEEDS = [
  { value: "normal", label: "Normal" },
  { value: "rapida", label: "Rápida" },
  { value: "lenta", label: "Lenta" },
];

export default function AutoAttendanceCard({ form, set, setValue, toggle, onCreateVoice, creatingVoice }) {
  return (
    <SectionCard title="Atendimento automático" description="Quando e como a Vick atende os clientes">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <div className="pr-3">
            <p className="text-[12.5px] font-semibold text-slate-800">Responder os clientes automaticamente</p>
            <p className="text-[11px] text-slate-400">A Vick responde na hora, sem precisar da sua intervenção</p>
          </div>
          <Switch checked={form.ai_enabled} onCheckedChange={toggle("ai_enabled")} />
        </div>

        <div className="space-y-1.5">
          <Label>Horário do atendente</Label>
          <Select value={form.ai_hours} onValueChange={(value) => setValue("ai_hours", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {HOURS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <div className="pr-3">
            <p className="text-[12.5px] font-semibold text-slate-800">Modo de teste</p>
            <p className="text-[11px] text-slate-400">Ligado, as respostas vão só para você — o cliente não recebe</p>
          </div>
          <Switch checked={form.ai_test_mode} onCheckedChange={toggle("ai_test_mode")} />
        </div>

        <div className="rounded-xl border border-border px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="pr-3">
              <p className="text-[12.5px] font-semibold text-slate-800">Responder em áudio</p>
              <p className="text-[11px] text-slate-400">A Vick manda a resposta em mensagem de voz</p>
            </div>
            <Switch checked={form.ai_audio} onCheckedChange={toggle("ai_audio")} />
          </div>

          {form.ai_audio && (
            <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
              <div className="space-y-1.5">
                <Label>Velocidade da voz</Label>
                <Select value={form.ai_voice_speed} onValueChange={(value) => setValue("ai_voice_speed", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SPEEDS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <button
                type="button"
                onClick={onCreateVoice}
                disabled={creatingVoice}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D4AF37] bg-[#111111] px-3 text-[12px] font-bold text-[#FACC15] transition hover:bg-[#1c1c1c] disabled:opacity-60"
              >
                {creatingVoice ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mic className="h-3.5 w-3.5" />}
                {form.ai_voice ? "Criar nova voz" : "Criar voz"}
              </button>

              {form.ai_voice && <audio controls src={form.ai_voice} className="h-9 w-full" />}
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}