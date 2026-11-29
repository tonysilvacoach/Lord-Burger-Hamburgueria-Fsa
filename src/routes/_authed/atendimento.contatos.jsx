import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Search, Users } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";
import AtendimentoTabs from "@/components/atendimento/AtendimentoTabs";
import StatCard from "@/components/overview/StatCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useReportData from "@/hooks/useReportData";
import { brl, whatsappLink } from "@/lib/format";
import { SEGMENTS, clientStats } from "@/lib/reports";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/atendimento/contatos")({
  head: () => ({ meta: [{ title: "Atendimento · Contatos" }] }),
  component: ContatosPage,
});

function ContatosPage() {
  const { orders, loading } = useReportData();
  const [term, setTerm] = useState("");

  const clients = useMemo(() => {
    const list = clientStats(orders);
    const search = term.trim().toLowerCase();
    return search
      ? list.filter(
          (client) =>
            (client.name || "").toLowerCase().includes(search) || (client.phone || "").includes(search),
        )
      : list;
  }, [orders, term]);

  const withPhone = clients.filter((client) => client.phone).length;

  return (
    <div className="mx-auto max-w-[1180px] space-y-4 px-4 py-5 lg:px-6">
      <AtendimentoTabs />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Contatos" value={loading ? "—" : clients.length} hint="clientes na base" icon={Users} tone="primary" />
        <StatCard label="Com WhatsApp" value={loading ? "—" : withPhone} hint="prontos para contato" icon={MessageCircle} tone="emerald" />
        <StatCard
          label="Recorrentes"
          value={loading ? "—" : clients.filter((client) => client.segment === "recorrente").length}
          hint="compraram recentemente"
          icon={Users}
          tone="sky"
        />
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar contato por nome ou telefone"
          className="h-9 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-[12.5px] outline-none focus:border-primary/40 focus:ring-4 focus:ring-primary/10"
        />
      </div>

      <SectionCard title="Base de contatos" description="Clientes que já pediram na loja" bodyClassName="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70">
              <TableHead className="text-[11px] uppercase tracking-wide">Cliente</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Telefone</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Pedidos</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Total gasto</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wide">Segmento</TableHead>
              <TableHead className="text-right text-[11px] uppercase tracking-wide">Ação</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!loading && clients.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-[12.5px] text-slate-400">
                  Nenhum contato encontrado.
                </TableCell>
              </TableRow>
            )}
            {clients.map((client) => {
              const segment = SEGMENTS[client.segment];
              return (
                <TableRow key={client.key}>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{client.name}</TableCell>
                  <TableCell className="text-[12px] text-slate-500">{client.phone || "—"}</TableCell>
                  <TableCell className="text-[12.5px] text-slate-600">{client.orders}</TableCell>
                  <TableCell className="text-[12.5px] font-semibold text-slate-800">{brl(client.spent)}</TableCell>
                  <TableCell>
                    <span className={cn("inline-flex rounded-full px-2 py-1 text-[10.5px] font-bold", segment.className)}>
                      {segment.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {client.phone ? (
                      <a
                        href={whatsappLink(client.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-7 items-center gap-1 rounded-lg bg-emerald-500 px-2 text-[11px] font-bold text-white transition hover:bg-emerald-600"
                      >
                        <MessageCircle className="h-3 w-3" />
                        Chamar
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">sem telefone</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </SectionCard>
    </div>
  );
}