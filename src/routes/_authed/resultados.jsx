import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/resultados")({
  component: ResultadosLayout,
});

const TABS = [
  { to: "/resultados", label: "Resumo", exact: true },
  { to: "/resultados/vendas", label: "Vendas" },
  { to: "/resultados/historico", label: "Histórico" },
  { to: "/resultados/cardapio", label: "Cardápio" },
  { to: "/resultados/clientes", label: "Clientes" },
  { to: "/resultados/qualidade", label: "Qualidade" },
  { to: "/resultados/atendimento", label: "Atendimento" },
  { to: "/resultados/indicacoes", label: "Indicações" },
  { to: "/resultados/cupons", label: "Cupons" },
  { to: "/resultados/utm", label: "UTM" },
  { to: "/resultados/produtos", label: "Produtos" },
  { to: "/resultados/feedbacks", label: "Feedbacks" },
];

function ResultadosLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 lg:px-6">
      <nav className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1 shadow-card">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "whitespace-nowrap rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-colors",
                active ? "bg-orange-50 text-orange-600" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <Outlet />
    </div>
  );
}