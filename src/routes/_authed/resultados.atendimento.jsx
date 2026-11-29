import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bot, CheckCircle2, Headphones } from "lucide-react";
import StatCard from "@/components/overview/StatCard";
import PeriodPicker from "@/components/reports/PeriodPicker";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl } from "@/lib/format";
import { channelSplit, summarize, withinPeriod } from "@/lib/reports";

export const Route = createFileRoute("/_authed/resultados/atendimento")({
  head: () => ({ meta: [{ title: "Resultados · Atendimento" }] }),
  component: AtendimentoReportPage,
});

function AtendimentoReportPage() {
  const { orders, loading } = useReportData();
  const [days, setDays] = useState(30);

  const data = useMemo(() => {
    const period = withinPeriod(orders, days);
    const channels = channelSplit(period);
    const summary = summarize(period);
    const ia = channels.find((channel) => channel.key === "whatsapp_ia");
    return {
      channels,
      summary,
      ia,
      iaShare: period.length ? Math.round(((ia?.count || 0) / period.length) * 100) : 0,
      iaTicket: ia?.count ? ia.revenue / ia.count : 0,
    };
  }, [orders, days]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">Pedidos por canal de atendimento no período.</p>
        <PeriodPicker value={days} onChange={setDays} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Atendimento por IA" value={loading ? "—" : `${data.iaShare}%`} hint="dos pedidos do período" icon={Bot} tone="violet" />
        <StatCard label="Pedidos via IA" value={loading ? "—" : data.ia?.count || 0} hint={brl(data.ia?.revenue || 0)} icon={Headphones} tone="primary" />
        <StatCard
          label="Taxa de conclusão"
          value={loading ? "—" : `${data.summary.count ? Math.round((data.summary.done / data.summary.count) * 100) : 0}%`}
          hint="pedidos finalizados"
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Canal</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Pedidos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Faturamento</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Ticket médio</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Participação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.channels.map((channel) => (
              <TableRow key={channel.key}>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{channel.label}</TableCell>
                <TableCell className="text-[12.5px] text-slate-600">{channel.count}</TableCell>
                <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(channel.revenue)}</TableCell>
                <TableCell className="text-[12.5px] text-slate-600">
                  {brl(channel.count ? channel.revenue / channel.count : 0)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-orange-400" style={{ width: `${channel.share}%` }} />
                    </div>
                    <span className="w-8 text-right text-[11.5px] font-semibold text-slate-500">{channel.share}%</span>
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