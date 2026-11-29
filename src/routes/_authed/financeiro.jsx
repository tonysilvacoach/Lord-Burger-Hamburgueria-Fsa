import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Banknote, CreditCard, Wallet } from "lucide-react";
import StatCard from "@/components/overview/StatCard";
import SectionCard from "@/components/common/SectionCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl, orderTotal } from "@/lib/format";
import { dayKey, formatDateTime } from "@/lib/reports";

export const Route = createFileRoute("/_authed/financeiro")({
  head: () => ({ meta: [{ title: "Financeiro · Caixa do dia" }] }),
  component: FinanceiroPage,
});

const PAYMENTS = { pix: "Pix", cartao: "Cartão", dinheiro: "Dinheiro" };

function FinanceiroPage() {
  const { orders, loading } = useReportData();

  const stats = useMemo(() => {
    const todayKey = dayKey(Date.now());
    const today = orders.filter((order) => dayKey(order.placed_at) === todayKey);
    const done = today.filter((order) => order.status === "concluido");
    const revenue = done.reduce((sum, order) => sum + orderTotal(order), 0);
    const byPayment = Object.keys(PAYMENTS).map((key) => {
      const list = done.filter((order) => order.payment_method === key);
      return { key, label: PAYMENTS[key], count: list.length, total: list.reduce((sum, order) => sum + orderTotal(order), 0) };
    });
    const pending = today
      .filter((order) => order.status !== "concluido")
      .reduce((sum, order) => sum + orderTotal(order), 0);
    const extract = orders
      .filter((order) => order.status === "concluido")
      .slice(0, 30);
    return { revenue, byPayment, pending, extract, doneCount: done.length };
  }, [orders]);

  const value = (input) => (loading ? "—" : input);

  return (
    <div className="mx-auto max-w-[1380px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Caixa do dia" value={value(brl(stats.revenue))} hint={`${stats.doneCount} pedidos concluídos`} icon={Wallet} tone="emerald" />
        <StatCard label="A receber" value={value(brl(stats.pending))} hint="pedidos em andamento" icon={Banknote} tone="primary" />
        {stats.byPayment.slice(0, 2).map((payment) => (
          <StatCard
            key={payment.key}
            label={payment.label}
            value={value(brl(payment.total))}
            hint={`${payment.count} pedidos hoje`}
            icon={CreditCard}
            tone="sky"
          />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Repasses e taxas" description="Resumo do dia">
          <div className="space-y-2.5">
            {stats.byPayment.map((payment) => (
              <div key={payment.key} className="flex items-center justify-between gap-3 text-[12.5px]">
                <span className="font-medium text-slate-600">{payment.label}</span>
                <span className="font-semibold text-slate-800">{brl(payment.total)}</span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-[12.5px]">
              <span className="font-semibold text-slate-800">Total do dia</span>
              <span className="font-heading font-extrabold text-slate-900">{brl(stats.revenue)}</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Extrato de pedidos"
          description="Últimos pedidos concluídos"
          className="lg:col-span-2"
          bodyClassName="p-0"
        >
          <div className="overflow-hidden rounded-b-2xl">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="text-[11px] uppercase tracking-wide">Pedido</TableHead>
                  <TableHead className="text-[11px] uppercase tracking-wide">Cliente</TableHead>
                  <TableHead className="text-[11px] uppercase tracking-wide">Pagamento</TableHead>
                  <TableHead className="text-[11px] uppercase tracking-wide">Data</TableHead>
                  <TableHead className="text-right text-[11px] uppercase tracking-wide">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-[12.5px] text-slate-400">
                      Carregando extrato...
                    </TableCell>
                  </TableRow>
                )}
                {!loading && stats.extract.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-[12.5px] text-slate-400">
                      Nenhum pedido concluído ainda.
                    </TableCell>
                  </TableRow>
                )}
                {stats.extract.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-heading text-[12.5px] font-bold text-slate-800">#{order.number}</TableCell>
                    <TableCell className="text-[12.5px] text-slate-600">{order.customer_name}</TableCell>
                    <TableCell className="text-[12px] text-slate-500">{PAYMENTS[order.payment_method] || "—"}</TableCell>
                    <TableCell className="text-[12px] text-slate-500">{formatDateTime(order.placed_at)}</TableCell>
                    <TableCell className="text-right text-[12.5px] font-semibold text-slate-800">
                      {brl(orderTotal(order))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}