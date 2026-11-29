import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/atendimento-ia", label: "Configurações" },
  { to: "/atendimento/base-conhecimento", label: "Base de conhecimento" },
  { to: "/atendimento/automacoes", label: "Automações" },
  { to: "/atendimento/contatos", label: "Contatos" },
  { to: "/atendimento/notificacoes", label: "Notificações" },
];

export default function AtendimentoTabs() {
  const { pathname } = useLocation();

  return (
    <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-white p-1">
      {TABS.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          className={cn(
            "shrink-0 rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition",
            pathname === tab.to
              ? "bg-[#111111] text-[#FACC15]"
              : "text-[#111111] hover:bg-[#D4AF37]/10",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}