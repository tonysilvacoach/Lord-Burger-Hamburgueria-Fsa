import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bike, Coins, Wallet } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import useStoreConfig from "@/lib/storeConfig";
import { brl } from "@/lib/format";
import { withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/motoboys/pagamento")({
  head: () => ({ meta: [{ title: "Motoboys · Pagamento" }] }),
  component: MotoboysPagamentoPage,
});

function MotoboysPagamentoPage() {
  const { orders, loading } = useReportData();
  const { config } = useStoreConfig();
  const [couriers, setCouriers] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [days, setDays] = useState(30);

  useEffect(() => {
    base44.entities.Courier.list("-created_date", 100).then(setCouriers);
  }, []);

  const deliveries = useMemo(
    () =>
      withinPeriod(orders, days).filter(
        (order) =>
          order.courier_name && (order.status === "saiu_entrega" || order.status === "concluido"),
      ),
    [orders, days],
  );

  const rows = couriers.map((courier) => {
    const count = deliveries.filter((order) => order.courier_name === courier.name).length;
    const fee = drafts[courier.id] ?? Number(courier.fee_per_delivery ?? config?.courier_default_fee ?? 6);
    return { ...courier, count, fee, total: count * fee };
  });

  const totalPayout = rows.reduce((sum, row) => sum + row.total, 0);
  const totalDeliveries = rows.reduce((sum, row) => sum + row.count, 0);

  const saveFee = async (courier) => {
    const value = Number(String(drafts[courier.id] ?? courier.fee_per_delivery ?? 0).replace(",", ".")) || 0;
    setCouriers((prev) => prev.map((item) => (item.id === courier.id ? { ...item, fee_per_delivery: value } : item)));
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[courier.id];
      return next;
    });
    await base44.entities.Courier.update(courier.id, { fee_per_delivery: value });
    toast.success(`Valor por entrega de ${courier.name} atualizado`);
  };

  return (
    <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">
          Só entram entregas com entregador atribuído no gestor de pedidos.
        </p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Repasse do período" value={loading ? "—" : brl(totalPayout)} hint={`últimos ${days} dias`} icon={Wallet} tone="emerald" />
        <StatCard label="Entregas atribuídas" value={loading ? "—" : totalDeliveries} hint="com entregador definido" icon={Bike} tone="primary" />
        <StatCard
          label="Média por entrega"
          value={brl(totalDeliveries ? totalPayout / totalDeliveries : 0)}
          hint="custo médio de entrega"
          icon={Coins}
          tone="sky"
        />
      </div>

      <SectionCard title="Repasse por entregador" description="Ajuste o valor pago por entrega" bodyClassName="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Entregador</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Entregas</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Valor por entrega</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Total a pagar</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {couriers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  Cadastre entregadores na aba Equipe para calcular o repasse.
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{row.name}</TableCell>
                <TableCell className="text-[12.5px] text-slate-600">{row.count}</TableCell>
                <TableCell>
                  <input
                    value={drafts[row.id] ?? String(row.fee)}
                    onChange={(event) => setDrafts((prev) => ({ ...prev, [row.id]: event.target.value }))}
                    onBlur={() => saveFee(row)}
                    inputMode="decimal"
                    aria-label={`Valor por entrega de ${row.name}`}
                    className="h-8 w-20 rounded-lg border border-border px-2 text-[12px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
                  />
                </TableCell>
                <TableCell className="text-right text-[12.5px] font-semibold text-slate-800">{brl(row.total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SectionCard>
    </div>
  );
}