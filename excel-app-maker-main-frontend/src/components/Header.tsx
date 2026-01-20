import { FileSpreadsheet, Settings, User, ChevronDown, Bell, Shield, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserRole } from "@/hooks/useAuth";

interface HeaderProps {
  projectName?: string;
  userRole?: UserRole;
  hasNotifications?: boolean;
  onLogout?: () => void;
}

export const Header = ({ 
  projectName = "My Data Project", 
  userRole = "admin",
  hasNotifications = false,
  onLogout
}: HeaderProps) => {
  const roleColors: Record<UserRole, string> = {
    admin: "bg-primary text-primary-foreground",
    user: "bg-secondary text-secondary-foreground",
    auditor: "bg-muted text-muted-foreground",
  };

  const roleLabels: Record<UserRole, string> = {
    admin: "Admin",
    user: "Viewer",
    auditor: "Auditor",
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo & Project */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary">
              <FileSpreadsheet className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg gradient-text">SheetSmart</span>
          </div>
          
          <div className="hidden md:flex items-center gap-2 pl-4 border-l border-border">
            <span className="text-sm text-muted-foreground">Project:</span>
            <span className="font-medium text-foreground">{projectName}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            {hasNotifications && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="glass" className="gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-sm font-medium">Account</span>
                </div>
                {userRole && (
                  <Badge className={`${roleColors[userRole]} ml-1 text-xs`}>
                    {roleLabels[userRole]}
                  </Badge>
                )}
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Shield className="mr-2 h-4 w-4" />
                Access Control
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive focus:text-destructive"
                onClick={onLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
