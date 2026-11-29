import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Sparkles } from "lucide-react";
import SectionCard from "@/components/common/SectionCard";

export const Route = createFileRoute("/_authed/novidades")({
  head: () => ({ meta: [{ title: "Novidades & Tutoriais" }] }),
  component: NovidadesPage,
});

const UPDATES = [
  {
    title: "Etapa Pronto no gestor de pedidos",
    description: "Agora o fluxo tem cinco etapas: Novos, Em preparo, Pronto, Saiu para entrega e Concluídos.",
  },
  {
    title: "Módulo de Resultados",
    description: "Relatórios de vendas, clientes, cupons, produtos e feedbacks com filtro de período.",
  },
  {
    title: "Nova navegação lateral",
    description: "Sidebar com submenus por módulo, atalhos de loja e acesso rápido ao cardápio e aos links.",
  },
];

const TUTORIALS = [
  "Cadastre produtos, categorias e complementos no Editor de cardápio.",
  "Configure horários, formas de pagamento e taxas em Administrar loja.",
  "Ative o Atendimento IA e ajuste o tom de voz do seu atendente.",
  "Use Disparos e fidelização para trazer clientes inativos de volta.",
  "Acompanhe o caixa e o extrato do dia em Financeiro.",
];

function NovidadesPage() {
  return (
    <div className="mx-auto max-w-[1380px] space-y-4 px-4 py-5 lg:px-6">
      <SectionCard title="Novidades" description="O que mudou no ChefFlow recentemente">
        <div className="space-y-3">
          {UPDATES.map((update) => (
            <div key={update.title} className="flex gap-3 rounded-2xl border border-border bg-white p-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-500">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-slate-800">{update.title}</p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-slate-500">{update.description}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Tutoriais rápidos" description="Guias para tirar o máximo da plataforma">
        <ol className="space-y-2.5">
          {TUTORIALS.map((tip, index) => (
            <li key={tip} className="flex gap-3 text-[12.5px] leading-relaxed text-slate-600">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-500">
                {index + 1}
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="mt-0.5 hidden h-3.5 w-3.5 text-slate-300" />
                {tip}
              </span>
            </li>
          ))}
        </ol>
      </SectionCard>
    </div>
  );
}