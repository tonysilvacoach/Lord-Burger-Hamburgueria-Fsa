import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Gift, Percent, Trophy } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import ConfigForm from "@/components/settings/ConfigForm";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import useStoreConfig from "@/lib/storeConfig";
import { brl } from "@/lib/format";
import { clientStats } from "@/lib/reports";

export const Route = createFileRoute("/_authed/fidelidade")({
  head: () => ({ meta: [{ title: "Disparos e fidelização · Fidelidade" }] }),
  component: FidelidadePage,
});

const FIELDS = [
  {
    key: "loyalty_enabled",
    label: "Programa de fidelidade",
    type: "switch",
    hint: "Credita cashback automaticamente em cada pedido concluído",
    default: true,
  },
  {
    key: "cashback_percent",
    label: "Cashback por pedido (%)",
    type: "number",
    hint: "Percentual do pedido que volta como crédito para o cliente",
    default: 3,
  },
  {
    key: "inactive_blast",
    label: "Resgatar clientes inativos",
    type: "switch",
    hint: "Envia cupom para quem não pede há um tempo",
    default: false,
  },
  {
    key: "inactive_days",
    label: "Dias sem pedido",
    type: "number",
    default: 30,
  },
];

function FidelidadePage() {
  const { orders, loading } = useReportData();
  const { config } = useStoreConfig();
  const percent = Number(config?.cashback_percent ?? 3);

  const ranking = useMemo(() => clientStats(orders).slice(0, 10), [orders]);
  const credit = ranking.reduce((sum, client) => sum + (client.spent * percent) / 100, 0);

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Cashback ativo" value={`${percent}%`} hint="por pedido concluído" icon={Percent} tone="primary" />
        <StatCard label="Crédito gerado" value={loading ? "—" : brl(credit)} hint="entre os 10 melhores clientes" icon={Gift} tone="emerald" />
        <StatCard label="Clientes no programa" value={loading ? "—" : ranking.length} hint="com histórico de compra" icon={Trophy} tone="violet" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ConfigForm title="Regras do programa" description="Como o cashback é creditado" fields={FIELDS} />

        <SectionCard title="Clientes que mais gastam" description="Base do ranking de fidelidade">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
                <TableHead className="text-[11px] uppercase tracking-wide">Cliente</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wide">Pedidos</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wide">Total gasto</TableHead>
                <TableHead className="text-right text-[11px] uppercase tracking-wide">Cashback</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!loading && ranking.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-8 text-center text-[12.5px] text-slate-400">
                    Nenhum cliente com pedidos ainda.
                  </TableCell>
                </TableRow>
              )}
              {ranking.map((client) => (
                <TableRow key={client.key}>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{client.name}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{client.orders}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{brl(client.spent)}</TableCell>
                  <TableCell className="text-right text-[12.5px] font-semibold text-emerald-600">
                    {brl((client.spent * percent) / 100)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SectionCard>
      </div>
    </div>
  );
}