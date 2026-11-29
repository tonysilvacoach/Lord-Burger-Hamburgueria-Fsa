import SidebarFooter from "@/components/layout/SidebarFooter";
import SidebarHeader from "@/components/layout/SidebarHeader";
import SidebarNav from "@/components/layout/SidebarNav";

export default function AppSidebar({ collapsed = false, onToggle, pendingCount = 0, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-card">
      <SidebarHeader collapsed={collapsed} onNavigate={onNavigate} />
      <SidebarNav collapsed={collapsed} pendingCount={pendingCount} onNavigate={onNavigate} onToggle={onToggle} />
      <SidebarFooter collapsed={collapsed} onToggle={onToggle} onNavigate={onNavigate} />
    </div>
  );
}