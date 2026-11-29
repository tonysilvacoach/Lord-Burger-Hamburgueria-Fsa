import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Link2, MessageCircle, ShoppingBag, Sparkles, TrendingUp } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";

export const Route = createFileRoute("/_authed/integracoes")({
  head: () => ({ meta: [{ title: "Integrações" }] }),
  component: IntegracoesPage,
});

const INTEGRATIONS = [
  {
    name: "WhatsApp com IA",
    description: "O atendente automático responde e anota pedidos no número da loja.",
    icon: MessageCircle,
    status: "Configurado na plataforma",
  },
  {
    name: "Cardápio digital",
    description: "Link e QR Code próprios para receber pedidos sem comissão.",
    icon: Link2,
    status: "Ativo",
  },
  {
    name: "Instagram",
    description: "Use o link do cardápio na bio e nos stories para converter seguidores.",
    icon: Instagram,
    status: "Divulgação manual",
  },
  {
    name: "Marketplaces (iFood)",
    description: "Centralize pedidos de marketplaces junto com os do canal próprio.",
    icon: ShoppingBag,
    status: "Não conectado",
  },
  {
    name: "Anúncios (Meta Ads)",
    description: "Acompanhe o investimento e o retorno das campanhas de tráfego pago.",
    icon: TrendingUp,
    status: "Não conectado",
  },
  {
    name: "Atendimento IA",
    description: "Personalidade, instruções e automações do robô de atendimento.",
    icon: Sparkles,
    status: "Ativo",
  },
];

function IntegracoesPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 lg:px-6">
      <SectionCard
        title="Integrações"
        description="Como o ChefFlow se conecta com os canais que você já usa"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon;
            const connected = item.status === "Ativo" || item.status === "Configurado na plataforma";
            return (
              <div key={item.name} className="rounded-2xl border border-border bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className={
                      connected
                        ? "inline-flex rounded-full bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-600"
                        : "inline-flex rounded-full bg-slate-100 px-2 py-1 text-[10.5px] font-bold text-slate-500"
                    }
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-3 text-[13px] font-semibold text-slate-800">{item.name}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.description}</p>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}