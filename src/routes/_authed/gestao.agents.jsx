import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, ChevronRight, Instagram, MessageCircle, Send, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/overview/StatCard";
import useStoreConfig from "@/lib/storeConfig";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authed/gestao/agents")({
  head: () => ({ meta: [{ title: "Gestão · Agents" }] }),
  component: AgentsPage,
});

function AgentsPage() {
  const { config, save } = useStoreConfig();

  const agents = [
    {
      key: "ai_enabled",
      name: config?.ai_name || "Vick",
      module: "Atendimento",
      role: "Atende o WhatsApp, monta o pedido e confirma o pagamento",
      icon: MessageCircle,
      active: config?.ai_enabled !== false,
      to: "/atendimento-ia",
    },
    {
      key: "agent_anderson_enabled",
      name: "Anderson",
      module: "Tráfego Pago",
      role: "Anúncios no Meta Ads e Google Meu Negócio ligados ao cardápio e à Vick",
      icon: TrendingUp,
      active: config?.agent_anderson_enabled !== false,
      to: "/trafego-pago",
    },
    {
      key: "agent_kleber_enabled",
      name: "Kleber",
      module: "Social Media",
      role: "Calendário de posts no Instagram, Facebook e Google Meu Negócio",
      icon: Instagram,
      active: config?.agent_kleber_enabled !== false,
      to: "/social-media",
    },
    {
      key: "agent_marta_enabled",
      name: "Marta",
      module: "Disparos e fidelização",
      role: "Disparos no WhatsApp, cupons e recompra da base de clientes",
      icon: Send,
      active: config?.agent_marta_enabled !== false,
      to: "/disparos",
    },
  ];

  const activeCount = agents.filter((agent) => agent.active).length;

  const toggle = async (agent, value) => {
    await save({ [agent.key]: value });
    toast.success(value ? `${agent.name} ativado` : `${agent.name} pausado`);
  };

  return (
    <div className="mx-auto max-w-[1080px] space-y-4 px-4 py-5 lg:px-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Agents ativos" value={activeCount} hint="trabalhando agora" icon={Bot} />
        <StatCard label="Agents configurados" value={agents.length} hint="na operação da loja" icon={Bot} tone="sky" />
        <StatCard
          label="Atendimento automático"
          value={config?.ai_auto_accept !== false ? "Ligado" : "Manual"}
          hint="aceite dos pedidos"
          icon={MessageCircle}
          tone="emerald"
        />
      </div>

      <SectionCard title="Seus agents" description="Cada agente responde por um módulo da operação">
        <div className="grid gap-2 sm:grid-cols-2">
          {agents.map((agent) => (
            <div key={agent.key} className="rounded-xl border border-border px-3 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#D4AF37]/15 text-[#8a6d1f]">
                    <agent.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-slate-800">{agent.name}</p>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">
                      {agent.module}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">{agent.role}</p>
                  </div>
                </div>
                <Switch checked={agent.active} onCheckedChange={(value) => toggle(agent, value)} />
              </div>
              <Link
                to={agent.to}
                className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold text-orange-600 hover:underline"
              >
                Abrir módulo
                <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}