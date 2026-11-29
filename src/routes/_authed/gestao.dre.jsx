import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Scale } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import useReportData from "@/hooks/useReportData";
import useStoreConfig from "@/lib/storeConfig";
import { brl, orderTotal } from "@/lib/format";
import { withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/gestao/dre")({
  head: () => ({ meta: [{ title: "Gestão · DRE" }] }),
  component: DrePage,
});

function DrePage() {
  const { orders, loading } = useReportData();
  const { config } = useStoreConfig();
  const [costs, setCosts] = useState([]);
  const [days, setDays] = useState(30);

  useEffect(() => {
    base44.entities.FixedCost.list("-created_date", 100).then(setCosts);
  }, []);

  const dre = useMemo(() => {
    const period = withinPeriod(orders, days);
    const done = period.filter((order) => order.status === "concluido");
    const revenue = done.reduce((sum, order) => sum + orderTotal(order), 0);
    const delivery = done.reduce((sum, order) => sum + Number(order.delivery_fee || 0), 0);
    const feePercent = Number(config?.finance_fee_percent ?? 2.99);
    const fees = (revenue * feePercent) / 100;
    const monthlyFixed = costs.filter((cost) => cost.active !== false).reduce((sum, cost) => sum + Number(cost.amount || 0), 0);
    const fixed = (monthlyFixed / 30) * days;
    const result = revenue - fees - fixed;
    return {
      revenue,
      delivery,
      fees,
      feePercent,
      fixed,
      monthlyFixed,
      result,
      margin: revenue ? (result / revenue) * 100 : 0,
      orders: done.length,
    };
  }, [orders, costs, days, config]);

  const value = (input) => (loading ? "—" : input);

  const lines = [
    { label: "Receita de vendas", value: dre.revenue, sign: "+" },
    { label: `Taxas de pagamento (${dre.feePercent}%)`, value: -dre.fees, sign: "−" },
    { label: "Custos fixos do período", value: -dre.fixed, sign: "−" },
  ];

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Somente pedidos concluídos entram na receita.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Receita" value={value(brl(dre.revenue))} hint={`${dre.orders} pedidos concluídos`} icon={ArrowUpRight} tone="emerald" />
        <StatCard label="Resultado" value={value(brl(dre.result))} hint="receita menos custos" icon={Scale} tone="primary" />
        <StatCard
          label="Margem"
          value={value(`${dre.margin.toFixed(1)}%`)}
          hint={dre.result >= 0 ? "lucro no período" : "prejuízo no período"}
          icon={dre.result >= 0 ? ArrowUpRight : ArrowDownRight}
          tone={dre.result >= 0 ? "emerald" : "primary"}
        />
      </div>

      <SectionCard title="Demonstrativo do período" description={`Últimos ${days} dias`} bodyClassName="p-0">
        <div className="divide-y divide-slate-100">
          {lines.map((line) => (
            <div key={line.label} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-[12.5px] text-slate-600">
                <span className="mr-1.5 text-slate-300">{line.sign}</span>
                {line.label}
              </span>
              <span className={line.value < 0 ? "text-[12.5px] font-semibold text-red-500" : "text-[12.5px] font-semibold text-slate-800"}>
                {brl(Math.abs(line.value))}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 bg-slate-50/70 px-4 py-3">
            <span className="text-[12.5px] font-bold text-slate-800">Resultado</span>
            <span className="font-heading text-[14px] font-extrabold text-slate-900">{brl(dre.result)}</span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Custos fixos considerados" description={`Total mensal de ${brl(dre.monthlyFixed)} rateado por dia`}>
        {costs.length === 0 ? (
          <p className="text-[12.5px] text-slate-400">
            Nenhum custo fixo cadastrado. Cadastre aluguel, folha e software para um DRE completo.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {costs.map((cost) => (
              <div key={cost.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div>
                  <p className="text-[12.5px] font-semibold text-slate-800">{cost.name}</p>
                  <p className="text-[11px] capitalize text-slate-400">{cost.category}</p>
                </div>
                <span className="text-[12.5px] font-semibold text-slate-700">{brl(cost.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}