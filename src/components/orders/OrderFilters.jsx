import { LayoutGrid, Link2, Search, Store, Bot, X } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "todos", label: "Todos", Icon: LayoutGrid },
  { value: "whatsapp_ia", label: "WhatsApp IA", Icon: Bot },
  { value: "link_direto", label: "Link Direto", Icon: Link2 },
  { value: "balcao", label: "Balcão", Icon: Store },
];

export default function OrderFilters({ channel, onChannel, query, onQuery, count }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-slate-50/80 p-1">
        {FILTERS.map(({ value, label, Icon }) => {
          const active = channel === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => onChannel(value)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition-all",
                active
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-border"
                  : "text-slate-500 hover:text-slate-800",
              )}
            >
              <Icon className={cn("h-3.5 w-3.5", active ? "text-primary" : "text-slate-400")} />
              {label}
            </button>
          );
        })}
      </div>

      <div className="relative sm:ml-auto">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Buscar por nº do pedido ou cliente"
          className="h-9 w-full rounded-xl border border-border bg-white pl-9 pr-8 text-[12.5px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary/40 focus:ring-4 focus:ring-primary/10 sm:w-[280px]"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQuery("")}
            className="absolute right-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Limpar busca"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <span className="hidden shrink-0 text-[11.5px] font-medium text-slate-400 lg:block">
        {count} pedido{count === 1 ? "" : "s"}
      </span>
    </div>
  );
}