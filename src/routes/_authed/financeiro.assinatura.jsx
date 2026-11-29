import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, CreditCard, Package } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import useStoreConfig from "@/lib/storeConfig";
import { brl } from "@/lib/format";
import { dayKey } from "@/lib/reports";

export const Route = createFileRoute("/_authed/financeiro/assinatura")({
  head: () => ({ meta: [{ title: "Financeiro · Assinatura" }] }),
  component: AssinaturaPage,
});

const PLAN = { name: "ChefFlow Pro", price: 249 };

function AssinaturaPage() {
  const { config } = useStoreConfig();
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([base44.entities.Order.list("-placed_at", 500), base44.entities.Product.count({}), base44.entities.User.list()]).then(
      ([orders, products, users]) => {
        if (!active) return;
        const month = dayKey(Date.now()).slice(0, 7);
        setUsage({
          orders: orders.filter((order) => dayKey(order.placed_at).startsWith(month)).length,
          products,
          users: users.length,
        });
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const closeDay = Number(config?.finance_close_day ?? 1);
  const today = new Date();
  let next = new Date(today.getFullYear(), today.getMonth(), closeDay);
  if (next <= today) next = new Date(today.getFullYear(), today.getMonth() + 1, closeDay);
  const nextLabel = next.toLocaleDateString("pt-BR", { day: "2-digit", month: "long" });

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Plano" value={PLAN.name} hint="ativo" icon={CreditCard} />
        <StatCard label="Mensalidade" value={brl(PLAN.price)} hint="cobrança mensal" icon={CalendarClock} tone="emerald" />
        <StatCard label="Próximo vencimento" value={nextLabel} hint={`fecha todo dia ${closeDay}`} icon={Package} tone="sky" />
      </div>

      <SectionCard title="Consumo no mês" description="Uso real da loja no plano atual">
        <div className="grid gap-2 sm:grid-cols-3">
          {[
            { label: "Pedidos", value: usage?.orders ?? 0 },
            { label: "Produtos", value: usage?.products ?? 0 },
            { label: "Usuários", value: usage?.users ?? 0 },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-border px-3 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">{item.label}</p>
              <p className="mt-0.5 font-heading text-[16px] font-extrabold text-slate-900">{item.value}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Forma de cobrança" description="Como a assinatura é paga">
        <div className="space-y-2 text-[12.5px] text-slate-600">
          <p>Assinatura mensal no cartão da loja, renovada automaticamente no dia {closeDay}.</p>
          <p className="text-[11.5px] text-slate-400">
            Para trocar o cartão ou encerrar a assinatura, fale com o suporte da ChefFlow.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}