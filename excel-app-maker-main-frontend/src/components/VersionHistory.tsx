import { useState } from "react";
import { Clock, GitBranch, ArrowUpCircle, ArrowDownCircle, Edit3, RotateCcw, User, Eye, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Version, VersionDiff } from "@/lib/versionManager";

interface VersionHistoryProps {
  versions: Version[];
  onRollback?: (versionId: string) => void;
  onCompare?: (versionId: string) => VersionDiff | null;
}

export const VersionHistory = ({ versions, onRollback, onCompare }: VersionHistoryProps) => {
  const [expandedVersion, setExpandedVersion] = useState<string | null>(null);
  const [compareDialog, setCompareDialog] = useState<{ open: boolean; diff: VersionDiff | null; versionId: string }>({
    open: false,
    diff: null,
    versionId: '',
  });
  const [rollbackDialog, setRollbackDialog] = useState<{ open: boolean; versionId: string; version: number }>({
    open: false,
    versionId: '',
    version: 0,
  });

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const handleCompare = (versionId: string) => {
    if (onCompare) {
      const diff = onCompare(versionId);
      setCompareDialog({ open: true, diff, versionId });
    }
  };

  const handleRollback = (versionId: string, version: number) => {
    setRollbackDialog({ open: true, versionId, version });
  };

  const confirmRollback = () => {
    if (onRollback) {
      onRollback(rollbackDialog.versionId);
    }
    setRollbackDialog({ open: false, versionId: '', version: 0 });
  };

  if (versions.length === 0) {
    return (
      <div className="w-full bg-card rounded-xl border border-border shadow-sm p-12 text-center">
        <GitBranch className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">No Versions Yet</h3>
        <p className="text-muted-foreground">Upload a file to create your first version</p>
      </div>
    );
  }

  return (
    <>
      <div className="w-full bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-foreground">Version History</h3>
            <Badge variant="secondary" className="ml-auto">
              {versions.length} version{versions.length !== 1 ? "s" : ""}
            </Badge>
          </div>
        </div>

        <div className="divide-y divide-border/50">
          {versions.map((version) => {
            const isExpanded = expandedVersion === version.id;
            
            return (
              <div
                key={version.id}
                className={cn(
                  "transition-colors",
                  version.isCurrent && "bg-primary/5 border-l-2 border-l-primary"
                )}
              >
                <div 
                  className="p-4 hover:bg-muted/30 cursor-pointer"
                  onClick={() => setExpandedVersion(isExpanded ? null : version.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "mt-0.5 p-2 rounded-lg",
                      version.isCurrent ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    )}>
                      <Clock className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground">
                          Version {version.version}
                        </span>
                        {version.isCurrent && (
                          <Badge className="bg-primary text-primary-foreground text-xs">
                            Current
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto">
                          {version.fileName}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {version.createdBy}
                        </span>
                        <span>•</span>
                        <span>{formatDate(version.createdAt)}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {version.changes.added > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-success">
                            <ArrowUpCircle className="w-3.5 h-3.5" />
                            {version.changes.added} added
                          </span>
                        )}
                        {version.changes.updated > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-primary">
                            <Edit3 className="w-3.5 h-3.5" />
                            {version.changes.updated} updated
                          </span>
                        )}
                        {version.changes.deleted > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-destructive">
                            <ArrowDownCircle className="w-3.5 h-3.5" />
                            {version.changes.deleted} deleted
                          </span>
                        )}
                        {version.changes.added === 0 && version.changes.updated === 0 && version.changes.deleted === 0 && (
                          <span className="text-xs text-muted-foreground">Initial upload</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!version.isCurrent && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompare(version.id);
                            }}
                            className="text-xs gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Compare
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRollback(version.id, version.version);
                            }}
                            className="text-xs gap-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Rollback
                          </Button>
                        </>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0">
                    <div className="ml-11 p-4 bg-muted/30 rounded-lg">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Rows</p>
                          <p className="font-medium text-foreground">{version.rows.length.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Columns</p>
                          <p className="font-medium text-foreground">{version.columns.length}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Created</p>
                          <p className="font-medium text-foreground">{version.createdAt.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">File</p>
                          <p className="font-medium text-foreground truncate" title={version.fileName}>
                            {version.fileName}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Compare Dialog */}
      <Dialog open={compareDialog.open} onOpenChange={(open) => setCompareDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Version Comparison</DialogTitle>
            <DialogDescription>
              Changes between version {compareDialog.versionId} and current version
            </DialogDescription>
          </DialogHeader>
          
          {compareDialog.diff && (
            <div className="space-y-4 max-h-96 overflow-auto">
              {compareDialog.diff.added.length > 0 && (
                <div>
                  <h4 className="font-medium text-success mb-2 flex items-center gap-2">
                    <ArrowUpCircle className="w-4 h-4" />
                    Added ({compareDialog.diff.added.length} rows)
                  </h4>
                  <div className="bg-success/10 border border-success/20 rounded-lg p-3 max-h-32 overflow-auto">
                    <pre className="text-xs">
                      {JSON.stringify(compareDialog.diff.added.slice(0, 5), null, 2)}
                      {compareDialog.diff.added.length > 5 && `\n... and ${compareDialog.diff.added.length - 5} more`}
                    </pre>
                  </div>
                </div>
              )}
              
              {compareDialog.diff.updated.length > 0 && (
                <div>
                  <h4 className="font-medium text-primary mb-2 flex items-center gap-2">
                    <Edit3 className="w-4 h-4" />
                    Updated ({compareDialog.diff.updated.length} rows)
                  </h4>
                  <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 max-h-32 overflow-auto">
                    <pre className="text-xs">
                      {JSON.stringify(compareDialog.diff.updated.slice(0, 3), null, 2)}
                      {compareDialog.diff.updated.length > 3 && `\n... and ${compareDialog.diff.updated.length - 3} more`}
                    </pre>
                  </div>
                </div>
              )}
              
              {compareDialog.diff.deleted.length > 0 && (
                <div>
                  <h4 className="font-medium text-destructive mb-2 flex items-center gap-2">
                    <ArrowDownCircle className="w-4 h-4" />
                    Deleted ({compareDialog.diff.deleted.length} rows)
                  </h4>
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 max-h-32 overflow-auto">
                    <pre className="text-xs">
                      {JSON.stringify(compareDialog.diff.deleted.slice(0, 5), null, 2)}
                      {compareDialog.diff.deleted.length > 5 && `\n... and ${compareDialog.diff.deleted.length - 5} more`}
                    </pre>
                  </div>
                </div>
              )}
              
              {compareDialog.diff.added.length === 0 && 
               compareDialog.diff.updated.length === 0 && 
               compareDialog.diff.deleted.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No differences found</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rollback Confirmation Dialog */}
      <Dialog open={rollbackDialog.open} onOpenChange={(open) => setRollbackDialog(prev => ({ ...prev, open }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Rollback</DialogTitle>
            <DialogDescription>
              Are you sure you want to rollback to version {rollbackDialog.version}? 
              This will create a new version with the data from that point.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRollbackDialog({ open: false, versionId: '', version: 0 })}>
              Cancel
            </Button>
            <Button onClick={confirmRollback}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Confirm Rollback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
