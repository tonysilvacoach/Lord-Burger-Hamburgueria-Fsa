import { Bot, Link2, Store } from "lucide-react";

const ICONS = { whatsapp_ia: Bot, link_direto: Link2, balcao: Store };

export default function ChannelMix({ data }) {
  return (
    <div className="space-y-3.5">
      {data.map((row) => {
        const Icon = ICONS[row.key] ?? Link2;
        return (
          <div key={row.key}>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-700">
                <Icon className="h-3.5 w-3.5 text-slate-400" />
                {row.label}
              </span>
              <span className="text-[11.5px] font-semibold text-slate-400">
                {row.count} pedido{row.count === 1 ? "" : "s"} · {row.share}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-slate-900" style={{ width: `${row.share}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}