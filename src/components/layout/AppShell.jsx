import { useEffect, useState } from "react";
import { Outlet } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import AppSidebar from "@/components/layout/AppSidebar";
import AppTopbar from "@/components/layout/AppTopbar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (localStorage.getItem("chefflow:sidebar") === "collapsed") setCollapsed(true);
  }, []);

  useEffect(() => {
    let active = true;
    const load = () =>
      base44.entities.Order.count({ status: "novos" }).then((total) => {
        if (active) setPendingCount(total);
      });
    load();
    const unsubscribe = base44.entities.Order.subscribe(load);
    return () => {
      active = false;
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const toggle = () =>
    setCollapsed((prev) => {
      localStorage.setItem("chefflow:sidebar", prev ? "expanded" : "collapsed");
      return !prev;
    });

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden border-r border-border bg-card transition-[width] duration-300 ease-out lg:block",
          collapsed ? "w-[84px]" : "w-[268px]",
        )}
      >
        <AppSidebar collapsed={collapsed} onToggle={toggle} pendingCount={pendingCount} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[282px] border-r border-border p-0">
          <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
          <AppSidebar
            pendingCount={pendingCount}
            onToggle={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-300 ease-out",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[268px]",
        )}
      >
        <AppTopbar onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}