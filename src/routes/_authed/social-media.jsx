import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/social-media")({
  head: () => ({ meta: [{ title: "Social Media" }] }),
  component: SocialLayout,
});

const TABS = [
  { to: "/social-media", label: "Calendário e aprovação", exact: true },
  { to: "/social-media/gerador", label: "Gerador de posts com IA" },
];

function SocialLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-5 lg:px-6">
      <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#09090B] px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#D4AF37]/15 text-[#FACC15]">
          <Instagram className="h-4 w-4" />
        </span>
        <div>
          <p className="font-heading text-[13.5px] font-bold text-white">Kleber · Social media</p>
          <p className="text-[11.5px] leading-relaxed text-white/60">
            Publicações do Instagram, Facebook e Google Meu Negócio criadas a partir do cardápio e da identidade da marca.
          </p>
        </div>
      </div>

      <nav className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-white p-1">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-[12.5px] font-bold transition",
                active ? "bg-[#111111] text-[#FACC15]" : "text-[#111111] hover:bg-[#D4AF37]/10",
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