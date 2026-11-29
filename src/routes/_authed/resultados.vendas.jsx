import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PeriodPicker from "@/components/reports/PeriodPicker";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { dailySeries } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/vendas")({
  head: () => ({ meta: [{ title: "Resultados · Vendas" }] }),
  component: VendasPage,
});

function VendasPage() {
  const { orders, loading } = useReportData();
  const [days, setDays] = useState(30);

  const rows = useMemo(() => dailySeries(orders, days).reverse(), [orders, days]);
  const totals = rows.reduce(
    (acc, row) => ({
      count: acc.count + row.count,
      done: acc.done + row.done,
      total: acc.total + row.total,
    }),
    { count: 0, done: 0, total: 0 },
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Faturamento considera apenas pedidos concluídos.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Dia</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Pedidos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Concluídos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Faturamento</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Ticket médio</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando vendas...
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              rows.map((row) => (
                <TableRow key={row.key} className={row.count === 0 ? "text-slate-400" : undefined}>
                  <TableCell className="text-[12.5px] font-semibold text-slate-700">{row.label}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{row.count}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{row.done}</TableCell>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(row.total)}</TableCell>
                  <TableCell className="text-right text-[12.5px] text-slate-600">
                    {brl(row.done ? row.total / row.done : 0)}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
          {!loading && (
            <tfoot>
              <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                <TableCell className="text-[12px] font-bold uppercase tracking-wide text-slate-500">Total</TableCell>
                <TableCell className="text-[12.5px] font-bold text-slate-800">{totals.count}</TableCell>
                <TableCell className="text-[12.5px] font-bold text-slate-800">{totals.done}</TableCell>
                <TableCell className="text-[12.5px] font-bold text-slate-900">{brl(totals.total)}</TableCell>
                <TableCell className="text-right text-[12.5px] font-bold text-slate-900">
                  {brl(totals.done ? totals.total / totals.done : 0)}
                </TableCell>
              </TableRow>
            </tfoot>
          )}
        </Table>
      </div>
    </div>
  );
}