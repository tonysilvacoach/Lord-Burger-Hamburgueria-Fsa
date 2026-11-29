import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Repeat, UserPlus, UserX, Users } from "lucide-react";
import StatCard from "@/components/overview/StatCard";
import CampaignManager from "@/components/campaigns/CampaignManager";
import useReportData from "@/hooks/useReportData";
import { clientStats } from "@/lib/reports";

export const Route = createFileRoute("/_authed/disparos")({
  head: () => ({ meta: [{ title: "Disparos e fidelização" }] }),
  component: DisparosPage,
});

function DisparosPage() {
  const { orders } = useReportData();
  const clients = useMemo(() => clientStats(orders), [orders]);
  const count = (segment) => clients.filter((client) => client.segment === segment).length;

  return (
    <div className="mx-auto max-w-[1380px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Base de clientes" value={clients.length} hint="com pedidos registrados" icon={Users} tone="primary" />
        <StatCard label="Novos" value={count("novo")} hint="primeira compra" icon={UserPlus} tone="sky" />
        <StatCard label="Recorrentes" value={count("recorrente")} hint="compraram nos últimos 30 dias" icon={Repeat} tone="emerald" />
        <StatCard label="Inativos" value={count("inativo")} hint="sem pedir há mais de 30 dias" icon={UserX} tone="violet" />
      </div>

      <CampaignManager
        kind="disparo"
        description="Monte campanhas de mensagem para trazer clientes de volta. A campanha nasce como rascunho e você ativa quando quiser."
        emptyHint="Nenhuma campanha de disparo criada ainda."
      />
    </div>
  );
}