import { Bot, Link2, Store } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  whatsapp_ia: {
    label: "WhatsApp IA",
    Icon: Bot,
    tone: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
  },
  link_direto: {
    label: "Link Direto",
    Icon: Link2,
    tone: "bg-sky-50 text-sky-700 ring-sky-200/70",
  },
  balcao: {
    label: "Balcão",
    Icon: Store,
    tone: "bg-slate-100 text-slate-600 ring-slate-200/70",
  },
};

export default function ChannelBadge({ channel, className }) {
  const { label, Icon, tone } = MAP[channel] ?? MAP.link_direto;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset",
        tone,
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}