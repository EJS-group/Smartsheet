import { useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar } from "@/components/Sidebar";
import { FileUpload } from "@/components/FileUpload";
import { DataTable } from "@/components/DataTable";
import { VersionHistory } from "@/components/VersionHistory";
import { Dashboard } from "@/components/Dashboard";
import { TeamManagement } from "@/components/TeamManagement";
import { LoginPage } from "@/components/LoginPage";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Shield, GitBranch, BarChart3, Loader2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDataStore } from "@/hooks/useDataStore";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { ResponsiveContainer } from "recharts";

type View = "upload" | "data" | "dashboard" | "versions" | "settings" | "team";

const Index = () => {
  const [currentView, setCurrentView] = useState<View>("upload");
  const dataStore = useDataStore();
  const auth = useAuth();

  const handleFileSelect = async (file: File) => {
    if (!auth.canUpload) {
      toast.error("Access Denied", {
        description: "You don't have permission to upload files. Contact your admin.",
      });
      return;
    }
    await dataStore.loadFile(file);
    setCurrentView("data");
  };

  const handleViewChange = (view: View) => {
    // Check permissions for views
    if (view === "versions" && !auth.canViewHistory) {
      toast.error("Access Denied", {
        description: "Only Admins and Auditors can view version history.",
      });
      return;
    }
    if (view === "upload" && !auth.canUpload && dataStore.hasData) {
      toast.error("Access Denied", {
        description: "You don't have permission to upload new files.",
      });
      return;
    }
    setCurrentView(view);
  };

  const handleExport = (filteredRows: any) => {
    if (!auth.canDownload) {
      toast.error("Access Denied", {
        description: "You don't have permission to export data.",
      });
      return;
    }
    dataStore.exportData(filteredRows);
  };

  const handleCellChange = auth.canEdit ? dataStore.updateCell : undefined;

  const features = [
    {
      icon: Sparkles,
      title: "Smart Validation",
      description: "Auto-detect data types and validate formats instantly",
    },
    {
      icon: GitBranch,
      title: "Version Control",
      description: "Track every change with automatic versioning",
    },
    {
      icon: BarChart3,
      title: "Live Dashboard",
      description: "Interactive charts and data visualization",
    },
    {
      icon: Shield,
      title: "Access Control",
      description: "Role-based permissions for your team",
    },
  ];

  // Show loading
  if (auth.isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-lg font-medium text-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!auth.isAuthenticated) {
    return <LoginPage onLogin={auth.login} isLoading={auth.isLoading} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        projectName={dataStore.hasData ? dataStore.projectName : undefined}
        userRole={auth.user?.role}
        onLogout={auth.logout}
      />

      <div className="flex">
        {dataStore.hasData && (
          <Sidebar
            currentView={currentView}
            onViewChange={handleViewChange}
            canUpload={auth.canUpload}
            canViewHistory={auth.canViewHistory}
            canManageTeam={auth.canManageTeam}
          />
        )}

        <main
          className={cn(
            "flex-1 min-h-[calc(100vh-4rem)] transition-all duration-300",
            dataStore.hasData ? "ml-64" : ""
          )}
        >
          {/* Loading Overlay */}
          {dataStore.isLoading && (
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-lg font-medium text-foreground">Processing your file...</p>
              </div>
            </div>
          )}

          {/* Upload View - Landing */}
          {currentView === "upload" && !dataStore.hasData && (
            <div className="min-h-[calc(100vh-4rem)]" style={{ background: "var(--gradient-hero)" }}>
              {/* Hero Section */}
              <div className="container max-w-6xl mx-auto px-4 pt-16 pb-12">
                <div className="text-center mb-12 animate-fade-in">
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 tracking-tight">
                    Turn your Excel files into
                    <span className="block gradient-text">smart web apps</span>
                  </h1>
                  <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                    Upload your spreadsheet and instantly get validation, version control,
                    dashboards, and team collaboration. No coding required.
                  </p>
                </div>

                {/* Upload Area */}
                {auth.canUpload ? (
                  <div className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
                    <FileUpload onFileSelect={handleFileSelect} />
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto p-12 rounded-2xl border-2 border-dashed border-border bg-muted/20 text-center animate-slide-up">
                    <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium text-foreground mb-2">
                      Upload Permission Required
                    </p>
                    <p className="text-muted-foreground">
                      Your role ({auth.user?.role}) doesn't allow file uploads.
                      Contact an admin to request access or to upload files for you.
                    </p>
                  </div>
                )}

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
                  {features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                      <div
                        key={feature.title}
                        className="group p-6 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-up"
                        style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                      >
                        <div className="p-3 rounded-xl bg-primary/10 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-2">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* CTA */}
                <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: "0.7s" }}>
                  <p className="text-sm text-muted-foreground">
                    Logged in as <span className="font-medium text-foreground">{auth.user?.name}</span> •
                    <span className="capitalize ml-1">{auth.user?.role}</span> role
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Upload View - Has Data */}
          {currentView === "upload" && dataStore.hasData && (
            <div className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Upload New Data</h2>
              {auth.canUpload ? (
                <FileUpload onFileSelect={handleFileSelect} />
              ) : (
                <div className="p-12 rounded-2xl border-2 border-dashed border-border bg-muted/20 text-center">
                  <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium text-foreground mb-2">
                    Upload Permission Required
                  </p>
                  <p className="text-muted-foreground">
                    Only Admins can upload new files.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Data View */}
          {currentView === "data" && dataStore.hasData && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Data Table</h2>
                <p className="text-muted-foreground">
                  {auth.canEdit ? "Click cells to edit • " : "View only • "}
                  {dataStore.rows.length.toLocaleString()} rows • {dataStore.columns.length} columns
                </p>
              </div>
              <ResponsiveContainer width="100%" height={500}>
                <DataTable 
                  columns={dataStore.columns}
                  rows={dataStore.rows}
                  onCellChange={handleCellChange}
                  onExport={handleExport}
                />
              </ResponsiveContainer>
            </div>
          )}

          {/* Dashboard View */}
          {currentView === "dashboard" && dataStore.hasData && dataStore.stats && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
                <p className="text-muted-foreground">Data quality and statistics overview</p>
              </div>
              <Dashboard
                stats={dataStore.stats}
                columns={dataStore.columns}
                rows={dataStore.rows}
                versionCount={dataStore.versions.length}
                lastUpdated={dataStore.currentVersion?.createdAt || new Date()}
              />
            </div>
          )}

          {/* Versions View */}
          {currentView === "versions" && dataStore.hasData && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Version History</h2>
                <p className="text-muted-foreground">Track changes and rollback to previous versions</p>
              </div>
              {auth.canViewHistory ? (
                <VersionHistory
                  versions={dataStore.versions}
                  onRollback={auth.canApprove ? dataStore.rollbackToVersion : undefined}
                  onCompare={dataStore.compareWithVersion}
                />
              ) : (
                <div className="glass-card rounded-xl p-12 text-center">
                  <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">Access Restricted</h3>
                  <p className="text-muted-foreground">
                    Only Admins and Auditors can view version history.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Team View */}
          {currentView === "team" && dataStore.hasData && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Team Management</h2>
                <p className="text-muted-foreground">Manage roles and permissions</p>
              </div>
              <TeamManagement
                canManageTeam={auth.canManageTeam}
                currentUserRole={auth.user?.role || 'user'}
              />
            </div>
          )}

          {/* Settings View Placeholder */}
          {currentView === "settings" && dataStore.hasData && (
            <div className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground">Settings</h2>
                <p className="text-muted-foreground">Configure your project</p>
              </div>
              <div className="glass-card rounded-xl p-12 text-center">
                <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Project Settings</h3>
                <p className="text-muted-foreground">Configuration options coming soon</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Index;
