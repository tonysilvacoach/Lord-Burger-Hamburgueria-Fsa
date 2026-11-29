import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl, CHANNELS, orderTotal, STATUS_META } from "@/lib/format";
import { formatDateTime } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/resultados/historico")({
  head: () => ({ meta: [{ title: "Resultados · Histórico de pedidos" }] }),
  component: HistoricoPage,
});

const STATUS_OPTIONS = [{ value: "todos", label: "Todos os status" }].concat(
  Object.entries(STATUS_META).map(([value, meta]) => ({ value, label: meta.label })),
);

function HistoricoPage() {
  const { orders, loading } = useReportData();
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("todos");

  const list = useMemo(() => {
    const search = term.trim().toLowerCase();
    return orders
      .filter((order) => (status === "todos" ? true : order.status === status))
      .filter((order) =>
        search
          ? String(order.number).includes(search) || (order.customer_name || "").toLowerCase().includes(search)
          : true,
      )
      .slice(0, 80);
  }, [orders, term, status]);

  const total = list.reduce((sum, order) => sum + orderTotal(order), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar por número ou cliente"
            className="h-9 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
          />
        </div>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-9 rounded-xl border border-border bg-white px-3 text-[12.5px] text-slate-600 outline-none focus:border-primary/40"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="ml-auto text-[12px] text-slate-400">
          {loading ? "Carregando..." : `${list.length} pedidos · ${brl(total)}`}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Pedido</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Cliente</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Canal</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Data</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Status</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && list.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum pedido encontrado com esses filtros.
                </TableCell>
              </TableRow>
            )}
            {list.map((order) => {
              const meta = STATUS_META[order.status];
              return (
                <TableRow key={order.id}>
                  <TableCell className="font-heading text-[12.5px] font-bold text-slate-800">#{order.number}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{order.customer_name}</TableCell>
                  <TableCell className="text-[12px] text-slate-500">{CHANNELS[order.channel] || "—"}</TableCell>
                  <TableCell className="text-[12px] text-slate-500">{formatDateTime(order.placed_at)}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-full px-2 py-1 text-[10.5px] font-bold ring-1", meta?.chip)}>
                      {meta?.label || order.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-[12.5px] font-semibold text-slate-800">
                    {brl(orderTotal(order))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}