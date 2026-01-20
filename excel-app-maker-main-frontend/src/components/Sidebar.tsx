import { useState } from "react";
import { 
  Upload, 
  Table2, 
  LayoutDashboard, 
  GitBranch, 
  Settings, 
  Users,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FolderOpen,
  Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type View = "upload" | "data" | "dashboard" | "versions" | "settings" | "team";

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  canUpload?: boolean;
  canViewHistory?: boolean;
  canManageTeam?: boolean;
}

export const Sidebar = ({ 
  currentView, 
  onViewChange,
  canUpload = false,
  canViewHistory = false,
  canManageTeam = false
}: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { id: "upload" as View, label: "Upload", icon: Upload, requiresPermission: true, hasPermission: canUpload },
    { id: "data" as View, label: "Data Table", icon: Table2, requiresPermission: false, hasPermission: true },
    { id: "dashboard" as View, label: "Dashboard", icon: LayoutDashboard, requiresPermission: false, hasPermission: true },
    { id: "versions" as View, label: "Versions", icon: GitBranch, requiresPermission: true, hasPermission: canViewHistory },
    { id: "team" as View, label: "Team", icon: Users, requiresPermission: false, hasPermission: true },
    { id: "settings" as View, label: "Settings", icon: Settings, requiresPermission: false, hasPermission: true },
  ];

  const recentProjects = [
    { name: "Sales Q4 2024", rows: 1520 },
    { name: "Customer Data", rows: 8340 },
    { name: "Inventory", rows: 456 },
  ];

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 h-[calc(100vh-4rem)] border-r border-sidebar-border bg-sidebar transition-all duration-300 z-40",
        collapsed ? "w-16" : "w-64"
      )}
      style={{ background: "var(--gradient-sidebar)" }}
    >
      <div className="flex flex-col h-full">
        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            const isLocked = item.requiresPermission && !item.hasPermission;
            
            const button = (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                disabled={isLocked}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-glow"
                    : isLocked
                    ? "text-sidebar-foreground/40 cursor-not-allowed"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <div className="relative">
                  <Icon className={cn("w-5 h-5 shrink-0", isActive && "animate-pulse-soft")} />
                  {isLocked && (
                    <Lock className="w-2.5 h-2.5 absolute -bottom-0.5 -right-0.5 text-warning" />
                  )}
                </div>
                {!collapsed && (
                  <span className="font-medium text-sm flex-1 text-left">{item.label}</span>
                )}
                {!collapsed && isLocked && (
                  <Lock className="w-3.5 h-3.5 text-warning" />
                )}
              </button>
            );

            if (collapsed && isLocked) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    {button}
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    <p>{item.label} - Requires permission</p>
                  </TooltipContent>
                </Tooltip>
              );
            }

            return button;
          })}
        </nav>

        {/* Recent Projects */}
        {!collapsed && (
          <div className="p-3 border-t border-sidebar-border">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-sidebar-foreground/60 uppercase tracking-wider">
              <FolderOpen className="w-4 h-4" />
              Recent
            </div>
            <div className="space-y-1 mt-1">
              {recentProjects.map((project) => (
                <button
                  key={project.name}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span className="truncate flex-1 text-left">{project.name}</span>
                  <span className="text-xs text-sidebar-foreground/50">{project.rows}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Collapse Toggle */}
        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full justify-center text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4 mr-2" />
                <span className="text-sm">Collapse</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
};
