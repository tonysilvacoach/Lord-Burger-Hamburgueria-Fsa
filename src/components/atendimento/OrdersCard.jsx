import SectionCard from "@/components/common/SectionCard";
import { Switch } from "@/components/ui/switch";

export default function OrdersCard({ form, toggle }) {
  return (
    <SectionCard title="Pedidos" description="O que a Vick pode fazer com o pedido do cliente">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <div className="pr-3">
            <p className="text-[12.5px] font-semibold text-slate-800">Anotar o pedido pela conversa</p>
            <p className="text-[11px] text-slate-400">
              A Vick monta o pedido, confirma endereço e forma de pagamento no WhatsApp
            </p>
          </div>
          <Switch checked={form.ai_take_orders} onCheckedChange={toggle("ai_take_orders")} />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <div className="pr-3">
            <p className="text-[12.5px] font-semibold text-slate-800">Aceitar pedidos automaticamente</p>
            <p className="text-[11px] text-slate-400">
              O pedido cai direto em “Em Preparo” sem passar pela sua confirmação
            </p>
          </div>
          <Switch checked={form.ai_auto_accept} onCheckedChange={toggle("ai_auto_accept")} />
        </div>
      </div>
    </SectionCard>
  );
}