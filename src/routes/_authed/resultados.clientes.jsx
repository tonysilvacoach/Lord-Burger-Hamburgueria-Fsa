import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Repeat, UserPlus, UserX, Users } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatCard from "@/components/overview/StatCard";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { SEGMENTS, clientStats, formatDateTime } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/resultados/clientes")({
  head: () => ({ meta: [{ title: "Resultados · Clientes" }] }),
  component: ClientesPage,
});

function ClientesPage() {
  const { orders, loading } = useReportData();
  const clients = useMemo(() => clientStats(orders), [orders]);

  const count = (segment) => clients.filter((client) => client.segment === segment).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Clientes" value={loading ? "—" : clients.length} hint="na base da loja" icon={Users} tone="primary" />
        <StatCard label="Novos" value={loading ? "—" : count("novo")} hint="com 1 pedido" icon={UserPlus} tone="sky" />
        <StatCard
          label="Recorrentes"
          value={loading ? "—" : count("recorrente")}
          hint="compraram nos últimos 30 dias"
          icon={Repeat}
          tone="emerald"
        />
        <StatCard label="Inativos" value={loading ? "—" : count("inativo")} hint="sem pedir há mais de 30 dias" icon={UserX} tone="violet" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Cliente</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Pedidos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Total gasto</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Ticket médio</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Último pedido</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Segmento</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Carregando clientes...
                </TableCell>
              </TableRow>
            )}
            {!loading && clients.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum cliente na base ainda.
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              clients.map((client) => {
                const segment = SEGMENTS[client.segment];
                return (
                  <TableRow key={client.key}>
                    <TableCell>
                      <p className="text-[12.5px] font-semibold text-slate-800">{client.name}</p>
                      <p className="text-[11px] text-slate-400">{client.phone || "sem telefone"}</p>
                    </TableCell>
                    <TableCell className="text-[12.5px] text-slate-600">{client.orders}</TableCell>
                    <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(client.spent)}</TableCell>
                    <TableCell className="text-[12.5px] text-slate-600">{brl(client.ticket)}</TableCell>
                    <TableCell className="text-[12.5px] text-slate-500">
                      {formatDateTime(client.last)}
                      <span className="ml-1 text-[11px] text-slate-400">
                        ({client.daysSince === 0 ? "hoje" : `há ${client.daysSince}d`})
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={cn("inline-flex rounded-full px-2 py-1 text-[11px] font-bold", segment.className)}>
                        {segment.label}
                      </span>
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