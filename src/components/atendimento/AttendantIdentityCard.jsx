import SectionCard from "@/components/common/SectionCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AttendantIdentityCard({ form, set }) {
  return (
    <SectionCard title="Seu atendente" description="Nome e mensagens da atendente automática">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="ai-name">Nome do atendente</Label>
          <Input id="ai-name" value={form.ai_name} onChange={set("ai_name")} placeholder="Vick" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ai-welcome">Mensagem de boas-vindas</Label>
          <textarea
            id="ai-welcome"
            value={form.welcome_message}
            onChange={set("welcome_message")}
            rows={2}
            className="w-full resize-none rounded-xl border border-input bg-white px-3 py-2 text-[13px] outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ai-instructions">Instruções do atendimento</Label>
          <textarea
            id="ai-instructions"
            value={form.ai_instructions}
            onChange={set("ai_instructions")}
            rows={3}
            className="w-full resize-none rounded-xl border border-input bg-white px-3 py-2 text-[13px] outline-none focus:ring-4 focus:ring-primary/10"
          />
        </div>
      </div>
    </SectionCard>
  );
}