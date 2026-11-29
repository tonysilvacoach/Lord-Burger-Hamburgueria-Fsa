import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Layers, Package, UtensilsCrossed } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StatCard from "@/components/overview/StatCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { productStats, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/cardapio")({
  head: () => ({ meta: [{ title: "Resultados · Cardápio" }] }),
  component: CardapioReportPage,
});

function CardapioReportPage() {
  const { orders, loading } = useReportData();
  const [products, setProducts] = useState([]);
  const [days, setDays] = useState(30);

  useEffect(() => {
    base44.entities.Product.list("-created_date", 300).then(setProducts);
  }, []);

  const report = useMemo(() => {
    const categories = new Map(products.map((product) => [product.name, product.category]));
    const stats = productStats(withinPeriod(orders, days));
    const grouped = new Map();
    stats.forEach((item) => {
      const category = categories.get(item.name) || "Sem categoria";
      const entry = grouped.get(category) || { category, qty: 0, revenue: 0, items: 0 };
      entry.qty += item.qty;
      entry.revenue += item.revenue;
      entry.items += 1;
      grouped.set(category, entry);
    });
    const rows = [...grouped.values()].sort((a, b) => b.revenue - a.revenue);
    const total = rows.reduce((sum, row) => sum + row.revenue, 0);
    return {
      rows: rows.map((row) => ({ ...row, share: total ? Math.round((row.revenue / total) * 100) : 0 })),
      total,
      sold: stats.reduce((sum, item) => sum + item.qty, 0),
      active: products.filter((product) => product.status === "ativo").length,
    };
  }, [orders, products, days]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Vendas do cardápio agrupadas por categoria.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Faturamento" value={loading ? "—" : brl(report.total)} hint={`últimos ${days} dias`} icon={UtensilsCrossed} tone="emerald" />
        <StatCard label="Itens vendidos" value={loading ? "—" : report.sold} hint="unidades no período" icon={Package} tone="primary" />
        <StatCard label="Produtos ativos" value={report.active} hint={`${products.length} no cardápio`} icon={Layers} tone="sky" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Categoria</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Produtos vendidos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Itens</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Faturamento</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Participação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && report.rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhuma venda de cardápio neste período.
                </TableCell>
              </TableRow>
            )}
            {report.rows.map((row) => (
              <TableRow key={row.category}>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{row.category}</TableCell>
                <TableCell className="text-[12.5px] text-slate-600">{row.items}</TableCell>
                <TableCell className="text-[12.5px] text-slate-600">{row.qty}</TableCell>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(row.revenue)}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-slate-900" style={{ width: `${row.share}%` }} />
                    </div>
                    <span className="w-8 text-right text-[11.5px] font-semibold text-slate-500">{row.share}%</span>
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