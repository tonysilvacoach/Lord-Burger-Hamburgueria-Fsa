import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight, Volume2, VolumeX } from "lucide-react";
import { NAV_MODULES } from "@/components/layout/navConfig";
import { cn } from "@/lib/utils";

export default function SidebarNav({ collapsed = false, pendingCount = 0, onNavigate, onToggle }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState({});
  const [sound, setSound] = useState(true);

  useEffect(() => {
    setSound(localStorage.getItem("chefflow:sound") !== "off");
  }, []);

  useEffect(() => {
    const group = NAV_MODULES.find((module) => module.children?.some((child) => child.to === pathname));
    if (group) setOpen((prev) => (prev[group.key] ? prev : { ...prev, [group.key]: true }));
  }, [pathname]);

  const toggleSound = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setSound((prev) => {
      const next = !prev;
      localStorage.setItem("chefflow:sound", next ? "on" : "off");
      return next;
    });
  };

  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const handleGroup = (key) => {
    if (collapsed) {
      onToggle?.();
      setOpen((prev) => ({ ...prev, [key]: true }));
      return;
    }
    setOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <nav className="thin-scrollbar flex-1 space-y-0.5 overflow-y-auto px-2 py-2.5">
      {NAV_MODULES.map((module) => {
        const Icon = module.icon;
        const active = module.to ? isActive(module.to) : module.children.some((child) => isActive(child.to));
        const expanded = Boolean(open[module.key]);
        const badge = module.badgeKey === "orders" ? pendingCount : 0;

        if (!module.children) {
          return (
            <Link
              key={module.key}
              to={module.to}
              onClick={onNavigate}
              title={collapsed ? module.label : undefined}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                collapsed && "justify-center px-0",
                active ? "bg-orange-50 text-orange-600" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
              )}
              <Icon
                className={cn("h-[17px] w-[17px] shrink-0", active ? "text-primary" : "text-slate-400 group-hover:text-slate-600")}
              />
              {!collapsed && <span className="truncate">{module.label}</span>}
              {module.sound && !collapsed && (
                <button
                  type="button"
                  onClick={toggleSound}
                  title={sound ? "Som de novos pedidos ligado" : "Som de novos pedidos desligado"}
                  className="ml-auto grid h-6 w-6 place-items-center rounded-md text-slate-400 transition hover:bg-white hover:text-slate-600"
                >
                  {sound ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>
              )}
              {badge > 0 &&
                (collapsed ? (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
                ) : (
                  <span
                    className={cn(
                      "grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white",
                      module.sound ? "" : "ml-auto",
                    )}
                  >
                    {badge}
                  </span>
                ))}
            </Link>
          );
        }

        return (
          <div key={module.key}>
            <button
              type="button"
              onClick={() => handleGroup(module.key)}
              title={collapsed ? module.label : undefined}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors",
                collapsed && "justify-center px-0",
                active ? "bg-orange-50/70 text-orange-600" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <Icon className={cn("h-[17px] w-[17px] shrink-0", active ? "text-primary" : "text-slate-400")} />
              {!collapsed && <span className="truncate">{module.label}</span>}
              {!collapsed && (
                <ChevronRight
                  className={cn("ml-auto h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200", expanded && "rotate-90")}
                />
              )}
            </button>

            {!collapsed && (
              <div
                className={cn(
                  "overflow-hidden transition-all duration-200 ease-out",
                  expanded ? "max-h-[900px] opacity-100" : "max-h-0 opacity-0",
                )}
              >
                <div className="my-1 ml-[26px] space-y-0.5 border-l border-slate-200 pl-2.5">
                  {module.children.map((child) => (
                    <Link
                      key={`${module.key}-${child.label}`}
                      to={child.to}
                      onClick={onNavigate}
                      className={cn(
                        "block rounded-lg px-2 py-1.5 text-[12px] transition-colors",
                        pathname === child.to
                          ? "bg-slate-100 font-semibold text-slate-900"
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-800",
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}