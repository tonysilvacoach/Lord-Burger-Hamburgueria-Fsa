import SectionCard from "@/components/common/SectionCard";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STYLES = [
  { value: "objetivo", label: "Objetivo e direto" },
  { value: "proximo", label: "Simpático e próximo" },
  { value: "vendedor", label: "Vendedor e persuasivo" },
];

const TONES = [
  { value: "feliz", label: "Feliz e educada" },
  { value: "amigável", label: "Amigável" },
  { value: "direto", label: "Direto" },
  { value: "divertido", label: "Divertido" },
];

const EMOJIS = [
  { value: "nenhum", label: "Nenhum" },
  { value: "pouco", label: "Uso leve" },
  { value: "moderado", label: "Uso moderado" },
  { value: "bastante", label: "Bastante" },
];

export default function PersonalityCard({ form, set, setValue, toggle }) {
  return (
    <SectionCard title="Personalidade" description="Como a Vick escreve para os clientes">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Estilo de resposta</Label>
            <Select value={form.ai_style} onValueChange={(value) => setValue("ai_style", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STYLES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Tom</Label>
            <Select value={form.ai_tone} onValueChange={(value) => setValue("ai_tone", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TONES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Emojis nas mensagens</Label>
          <Select value={form.ai_emoji} onValueChange={(value) => setValue("ai_emoji", value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EMOJIS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="rounded-xl border border-border px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="pr-3">
              <p className="text-[12.5px] font-semibold text-slate-800">Usar personalidade avançada</p>
              <p className="text-[11px] text-slate-400">Você descreve com suas palavras como a Vick deve falar</p>
            </div>
            <Switch checked={form.ai_advanced} onCheckedChange={toggle("ai_advanced")} />
          </div>

          {form.ai_advanced && (
            <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
              <div className="space-y-1.5">
                <Label htmlFor="ai-persona">Como a Vick deve falar</Label>
                <textarea
                  id="ai-persona"
                  value={form.ai_persona}
                  onChange={set("ai_persona")}
                  rows={3}
                  placeholder="Ex.: fale como uma atendente de balcão, chame o cliente pelo nome e sugira bebida."
                  className="w-full resize-none rounded-xl border border-input bg-white px-3 py-2 text-[13px] outline-none focus:ring-4 focus:ring-primary/10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ai-avoid">O que ela deve evitar</Label>
                <textarea
                  id="ai-avoid"
                  value={form.ai_avoid}
                  onChange={set("ai_avoid")}
                  rows={2}
                  placeholder="Ex.: não prometa prazo menor que o informado e não fale de concorrentes."
                  className="w-full resize-none rounded-xl border border-input bg-white px-3 py-2 text-[13px] outline-none focus:ring-4 focus:ring-primary/10"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </SectionCard>
  );
}