import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, CreditCard, Gauge } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import { dayKey } from "@/lib/reports";
import { brl } from "@/lib/format";

export const Route = createFileRoute("/_authed/gestao/plano-uso")({
  head: () => ({ meta: [{ title: "Gestão · Plano e uso" }] }),
  component: PlanPage,
});

const PLAN = { name: "ChefFlow Pro", price: 249, orders: 2000, products: 300, users: 10, campaigns: 5000 };

function PlanPage() {
  const [usage, setUsage] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      base44.entities.Order.list("-placed_at", 500),
      base44.entities.Product.count({}),
      base44.entities.Coupon.count({}),
      base44.entities.User.list(),
      base44.entities.Campaign.count({}),
    ]).then(([orders, products, coupons, users, campaigns]) => {
      if (!active) return;
      const month = dayKey(Date.now()).slice(0, 7);
      setUsage({
        orders: orders.filter((order) => dayKey(order.placed_at).startsWith(month)).length,
        products,
        coupons,
        users: users.length,
        campaigns,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = [
    { key: "orders", label: "Pedidos no mês", limit: PLAN.orders },
    { key: "products", label: "Produtos no cardápio", limit: PLAN.products },
    { key: "campaigns", label: "Disparos enviados", limit: PLAN.campaigns },
    { key: "users", label: "Usuários do painel", limit: PLAN.users },
  ];

  const pct = (used, limit) => Math.min(100, Math.round((used / limit) * 100));

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid gap-3 lg:grid-cols-3">
        <StatCard label="Plano atual" value={PLAN.name} hint="renovação mensal" icon={CreditCard} />
        <StatCard label="Mensalidade" value={brl(PLAN.price)} hint="cobrada no cartão da loja" icon={CalendarCheck} tone="emerald" />
        <StatCard
          label="Consumo do plano"
          value={usage ? `${pct(usage.orders, PLAN.orders)}%` : "—"}
          hint="pedidos no mês"
          icon={Gauge}
          tone="sky"
        />
      </div>

      <SectionCard title="Uso do plano" description="Limites do mês corrente">
        <div className="space-y-4">
          {rows.map((row) => {
            const used = usage?.[row.key] ?? 0;
            const share = pct(used, row.limit);
            return (
              <div key={row.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[12.5px] font-semibold text-slate-700">{row.label}</p>
                  <span className="text-[11.5px] text-slate-500">
                    {usage ? `${used} de ${row.limit}` : "—"}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={share >= 90 ? "h-full rounded-full bg-red-500" : "h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500"}
                    style={{ width: `${usage ? share : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="O que está incluído" description="Recursos liberados no seu plano">
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            "Atendimento automático no WhatsApp",
            "Cardápio digital ilimitado no link da loja",
            "Gestor de pedidos em tempo real",
            "Cupons, cashback e disparos",
            "Relatórios de vendas, clientes e DRE",
            "KDS, impressão térmica e tela de entrega",
          ].map((item) => (
            <div key={item} className="rounded-xl border border-border px-3 py-2.5 text-[12.5px] text-slate-600">
              {item}
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}