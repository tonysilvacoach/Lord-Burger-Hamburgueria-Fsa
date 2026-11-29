import { Banknote, Eye, MousePointerClick, ShoppingBag, Target, TrendingUp, Wallet } from "lucide-react";
import StatCard from "@/components/overview/StatCard";
import { brl } from "@/lib/format";

export default function AdsMetrics({ totals, loading }) {
  const money = (value) => (loading ? "—" : brl(value));

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatCard label="Investimento" value={money(totals.spend)} hint="verba dos anúncios" icon={Wallet} />
      <StatCard label="Alcance" value={loading ? "—" : totals.reach} hint="visitas únicas" icon={Eye} tone="sky" />
      <StatCard
        label="Cliques"
        value={loading ? "—" : totals.clicks}
        hint="aberturas do cardápio"
        icon={MousePointerClick}
        tone="violet"
      />
      <StatCard
        label="Pedidos gerados"
        value={loading ? "—" : totals.orders}
        hint="compras atribuídas"
        icon={ShoppingBag}
        tone="emerald"
      />
      <StatCard label="Faturamento" value={money(totals.revenue)} hint="vindo dos anúncios" icon={Banknote} tone="emerald" />
      <StatCard
        label="ROAS"
        value={loading ? "—" : `${totals.roas.toFixed(2)}x`}
        hint="retorno por real investido"
        icon={TrendingUp}
      />
      <StatCard label="CPA" value={money(totals.cpa)} hint="custo por aquisição" icon={Target} tone="sky" />
      <StatCard
        label="Ticket dos anúncios"
        value={loading || !totals.orders ? "—" : brl(totals.revenue / totals.orders)}
        hint="média por pedido"
        icon={Banknote}
        tone="violet"
      />
    </div>
  );
}