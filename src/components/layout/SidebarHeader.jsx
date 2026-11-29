import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, ChevronRight, Plus, QrCode, RefreshCw, Store } from "lucide-react";
import StoreLinksDialog from "@/components/layout/StoreLinksDialog";
import { QUICK_LINKS } from "@/components/layout/navConfig";
import { loadStoreConfig } from "@/lib/storeConfig";
import { cn } from "@/lib/utils";

export default function SidebarHeader({ collapsed = false, onNavigate }) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);

  const load = () => {
    setLoading(true);
    loadStoreConfig()
      .then(setConfig)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const open = config?.open_now !== false;

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 border-b border-border px-2 py-3">
        <Link
          to="/configuracoes"
          onClick={onNavigate}
          title={config?.store_name || "Sua loja"}
          className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-sm shadow-orange-500/30"
        >
          <Store className="h-[18px] w-[18px]" />
        </Link>
        <button
          type="button"
          onClick={load}
          title={open ? "Loja aberta" : "Loja fechada"}
          className="grid h-7 w-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-50"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
        </button>
      </div>
    );
  }

  return (
    <div className="border-b border-border px-3 py-3">
      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex w-full items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-2 text-left transition hover:border-slate-300"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white">
            <Store className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-heading text-[13px] font-extrabold leading-tight text-slate-900">
              {config?.store_name || "Sua loja"}
            </span>
            <span className="mt-0.5 flex items-center gap-1 text-[10.5px] font-semibold">
              <span className={cn("h-1.5 w-1.5 rounded-full", open ? "bg-emerald-500" : "bg-slate-400")} />
              <span className={open ? "text-emerald-600" : "text-slate-500"}>
                {open ? "Loja aberta" : "Loja fechada"}
              </span>
            </span>
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-400 transition", menuOpen && "rotate-180")} />
        </button>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-border bg-white p-1 shadow-soft">
            {Object.values(QUICK_LINKS).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate?.();
                  }}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Icon className="h-3.5 w-3.5 text-slate-400" />
                  {item.label}
                </Link>
              );
            })}
            <div className="my-1 h-px bg-slate-100" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                load();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5 text-slate-400", loading && "animate-spin")} />
              Atualizar status
            </button>
          </div>
        )}

        <Link
          to="/cardapio"
          onClick={onNavigate}
          aria-label="Adicionar item ao cardápio"
          className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-card bg-slate-900 text-white shadow-sm transition hover:bg-slate-700"
        >
          <Plus className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => window.open("/cardapio-digital", "_blank", "noopener")}
          className="flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
        >
          Acessar cardápio
        </button>
        <button
          type="button"
          onClick={() => setLinksOpen(true)}
          className="flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
        >
          <QrCode className="h-3 w-3" />
          QR Code & Links
        </button>
      </div>

      <StoreLinksDialog open={linksOpen} onOpenChange={setLinksOpen} storeName={config?.store_name} />
    </div>
  );
}