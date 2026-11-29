import { useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Menu, Search, Store } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { PAGE_TITLES } from "@/components/layout/navConfig";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import useStoreConfig from "@/lib/storeConfig";

const PAGE_SUBS = {
  "/": "Acompanhe e mova os pedidos em tempo real",
  "/resultados": "Desempenho de vendas, clientes e cupons",
  "/financeiro": "Caixa do dia, extrato e repasses",
  "/motoboys": "Entregadores e entregas em andamento",
  "/disparos": "Campanhas para trazer o cliente de volta",
  "/trafego-pago": "Campanhas e investimento em anúncios",
  "/social-media": "Publicações e conteúdo das redes",
  "/integracoes": "Conexões com plataformas externas",
  "/novidades": "Atualizações e guias rápidos",
  "/cardapio": "Produtos, categorias e disponibilidade",
  "/atendimento-ia": "Seu atendente automático no WhatsApp",
  "/marketing": "Promoções que trazem o cliente de volta",
  "/entregas": "Zonas de entrega, prazos e frete",
  "/configuracoes": "Dados da loja e preferências",
  "/cozinha": "Pedidos na cozinha em tempo real",
  "/tela-entrega": "Acompanhamento das entregas na TV",
  "/fidelidade": "Cashback e clientes fiéis",
};

export default function AppTopbar({ onOpenMobile }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const { user } = useAuth();
  const meta = { title: PAGE_TITLES[pathname] ?? "ChefFlow", sub: PAGE_SUBS[pathname] ?? "" };
  const { config, save } = useStoreConfig();
  const storeOpen = config?.open_now !== false;
  const [term, setTerm] = useState("");

  const submit = (event) => {
    event.preventDefault();
    navigate({ to: "/", search: { q: term.trim() || undefined } });
  };

  const toggleStore = async (value) => {
    try {
      await save({ open_now: value });
    } catch (error) {
      toast.error("Não foi possível alterar o status da loja.");
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-white/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
        <button
          type="button"
          onClick={onOpenMobile}
          className="grid h-9 w-9 place-items-center rounded-xl border border-border text-slate-500 lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-heading text-[17px] font-bold leading-tight text-slate-900">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[12px] text-slate-400 sm:block">{meta.sub}</p>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:gap-3">
          <form onSubmit={submit} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Buscar pedido ou cliente"
              className="h-9 w-[240px] rounded-xl border border-border bg-slate-50/80 pl-9 pr-14 text-[13px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:ring-4 focus:ring-primary/10"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-border bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
              ⏎
            </kbd>
          </form>

          <button
            type="button"
            onClick={() => window.open("/cardapio-digital", "_blank", "noopener")}
            className="hidden h-9 items-center gap-2 rounded-xl border border-border bg-white px-3 text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:flex"
          >
            <Store className="h-4 w-4 text-slate-400" />
            Ver Loja Online
          </button>

          <div className="flex items-center gap-2.5 rounded-full border border-border bg-white py-1 pl-3 pr-1.5">
            <span className="relative flex h-2 w-2 shrink-0">
              {storeOpen && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              )}
              <span
                className={cn(
                  "relative inline-flex h-2 w-2 rounded-full",
                  storeOpen ? "bg-emerald-500" : "bg-slate-400",
                )}
              />
            </span>
            <span
              className={cn(
                "whitespace-nowrap text-[12px] font-semibold",
                storeOpen ? "text-emerald-700" : "text-slate-500",
              )}
            >
              {storeOpen ? "Loja Aberta" : "Loja Pausada"}
            </span>
            <Switch checked={storeOpen} onCheckedChange={toggleStore} aria-label="Status da loja" />
          </div>

          <div className="hidden h-9 w-9 place-items-center rounded-full bg-slate-900 text-[11px] font-bold text-white sm:grid">
            {initials(user?.full_name || user?.email || "CF") || "CF"}
          </div>
        </div>
      </div>

    </header>
  );
}