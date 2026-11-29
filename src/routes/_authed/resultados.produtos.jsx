import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import PeriodPicker from "@/components/reports/PeriodPicker";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { productStats, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/produtos")({
  head: () => ({ meta: [{ title: "Resultados · Produtos" }] }),
  component: ProdutosPage,
});

function ProdutosPage() {
  const { orders, loading } = useReportData();
  const [days, setDays] = useState(30);

  const products = useMemo(() => productStats(withinPeriod(orders, days)), [orders, days]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Itens dos pedidos concluídos, ordenados por faturamento.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Produto</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Qtd vendida</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Faturamento</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Participação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando produtos...
                </TableCell>
              </TableRow>
            )}
            {!loading && products.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum item vendido neste período.
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              products.map((product) => (
                <TableRow key={product.name}>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{product.name}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{product.qty}</TableCell>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(product.revenue)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-slate-900" style={{ width: `${product.share}%` }} />
                      </div>
                      <span className="w-8 text-right text-[11.5px] font-semibold text-slate-500">{product.share}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}