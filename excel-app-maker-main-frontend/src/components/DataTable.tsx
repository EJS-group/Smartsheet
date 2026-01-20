import { useState, useMemo, useCallback } from "react";
import { AlertCircle, CheckCircle2, AlertTriangle, Search, Filter, Download, ChevronLeft, ChevronRight, X, SortAsc, SortDesc } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ParsedColumn } from "@/lib/excelParser";
import { RowValidation, CellValidation } from "@/lib/validation";

interface DataTableProps {
  columns: ParsedColumn[];
  rows: RowValidation[];
  onCellChange?: (rowId: string, key: string, value: string) => void;
  onExport?: (filteredRows: RowValidation[]) => void;
}

type SortDirection = 'asc' | 'desc' | null;
type FilterType = 'all' | 'valid' | 'errors' | 'warnings';

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const DataTable = ({ columns, rows, onCellChange, onExport }: DataTableProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRow, setSelectedRow] = useState<string | null>(null);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set(columns.map(c => c.key)));
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingCell, setEditingCell] = useState<{ rowId: string; key: string } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Filter rows
  const filteredRows = useMemo(() => {
    let result = [...rows];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((row) =>
        Object.values(row.data).some((value) =>
          String(value).toLowerCase().includes(term)
        )
      );
    }

    // Type filter
    switch (filterType) {
      case 'valid':
        result = result.filter(row => !row.hasErrors && !row.hasWarnings);
        break;
      case 'errors':
        result = result.filter(row => row.hasErrors);
        break;
      case 'warnings':
        result = result.filter(row => row.hasWarnings && !row.hasErrors);
        break;
    }

    // Sorting
    if (sortColumn && sortDirection) {
      result.sort((a, b) => {
        const aVal = a.data[sortColumn];
        const bVal = b.data[sortColumn];

        if (aVal === bVal) return 0;
        if (aVal === '' || aVal === null || aVal === undefined) return 1;
        if (bVal === '' || bVal === null || bVal === undefined) return -1;

        const comparison = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
        return sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [rows, searchTerm, filterType, sortColumn, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredRows.length / pageSize);
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  // Stats
  const errorCount = rows.reduce((acc, row) =>
    acc + Object.values(row.validations).filter(v => !v.isValid && v.type === "error").length, 0
  );

  const warningCount = rows.reduce((acc, row) =>
    acc + Object.values(row.validations).filter(v => !v.isValid && v.type === "warning").length, 0
  );

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const getCellClass = (validation?: CellValidation) => {
    if (!validation || validation.isValid) return "";
    if (validation.type === "error") return "bg-destructive/10 border-destructive/50";
    if (validation.type === "warning") return "bg-warning/10 border-warning/50";
    return "";
  };

  const getValidationIcon = (validation?: CellValidation) => {
    if (!validation || validation.isValid) return null;
    if (validation.type === "error") {
      return <AlertCircle className="w-3.5 h-3.5 text-destructive shrink-0" />;
    }
    if (validation.type === "warning") {
      return <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0" />;
    }
    return null;
  };

  const startEditing = (rowId: string, key: string, currentValue: string | number) => {
    setEditingCell({ rowId, key });
    setEditValue(String(currentValue));
  };

  const saveEdit = () => {
    if (editingCell && onCellChange) {
      onCellChange(editingCell.rowId, editingCell.key, editValue);
    }
    setEditingCell(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const displayedColumns = columns.filter(col => visibleColumns.has(col.key));

  return (
    <div className="w-full bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-4 bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search data..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 w-64"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <Select value={filterType} onValueChange={(v) => { setFilterType(v as FilterType); setCurrentPage(1); }}>
            <SelectTrigger className="w-36">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All rows</SelectItem>
              <SelectItem value="valid">Valid only</SelectItem>
              <SelectItem value="errors">With errors</SelectItem>
              <SelectItem value="warnings">With warnings</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                Columns ({displayedColumns.length}/{columns.length})
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56" align="start">
              <div className="space-y-2">
                <p className="text-sm font-medium">Toggle columns</p>
                {columns.map(col => (
                  <div key={col.key} className="flex items-center gap-2">
                    <Checkbox
                      id={col.key}
                      checked={visibleColumns.has(col.key)}
                      onCheckedChange={() => toggleColumn(col.key)}
                    />
                    <Label htmlFor={col.key} className="text-sm cursor-pointer">
                      {col.label}
                    </Label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-center gap-4">
          {errorCount > 0 && (
            <Badge variant="destructive" className="gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {errorCount} error{errorCount !== 1 ? "s" : ""}
            </Badge>
          )}
          {warningCount > 0 && (
            <Badge className="gap-1.5 bg-warning text-warning-foreground">
              <AlertTriangle className="w-3.5 h-3.5" />
              {warningCount} warning{warningCount !== 1 ? "s" : ""}
            </Badge>
          )}
          {errorCount === 0 && warningCount === 0 && rows.length > 0 && (
            <Badge className="gap-1.5 bg-success text-success-foreground">
              <CheckCircle2 className="w-3.5 h-3.5" />
              All valid
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExport?.(filteredRows)}
            disabled={filteredRows.length === 0}
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export ({filteredRows.length})
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50">
              {/* Index column */}
              <th className="w-12 px-4 py-3 text-left">
                <span className="text-xs font-medium text-muted-foreground">#</span>
              </th>

              {displayedColumns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left cursor-pointer hover:bg-muted/70 transition-colors"
                  onClick={() => handleSort(col.key)}
                >
                  {/* ✅ Two-line header */}
                  <div className="flex flex-col leading-tight">
                    {/* Line 1: Label + required */}
                    <div className="flex items-center gap-1 text-xs font-semibold text-foreground uppercase tracking-wide">
                      <span>{col.label}</span>
                      {col.required && (
                        <span className="text-destructive">*</span>
                      )}
                    </div>

                    {/* Line 2: PK + type */}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      {col.isPrimaryKey && (
                        <span className="font-medium text-primary">PK</span>
                      )}
                      <span>({col.type})</span>

                      {sortColumn === col.key && (
                        sortDirection === 'asc' ? (
                          <SortAsc className="w-3 h-3 text-primary ml-1" />
                        ) : (
                          <SortDesc className="w-3 h-3 text-primary ml-1" />
                        )
                      )}
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginatedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={displayedColumns.length + 1}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {rows.length === 0
                    ? "No data loaded"
                    : "No matching rows found"}
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, index) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedRow(row.id)}
                  className={cn(
                    "border-t border-border/50 hover:bg-muted/30 cursor-pointer transition-colors",
                    selectedRow === row.id && "bg-primary/5",
                    row.hasErrors && "bg-destructive/5",
                    row.hasWarnings && !row.hasErrors && "bg-warning/5"
                  )}
                >
                  {/* Row index */}
                  <td className="px-4 py-3">
                    <span className="text-xs text-muted-foreground font-mono">
                      {(currentPage - 1) * pageSize + index + 1}
                    </span>
                  </td>

                  {displayedColumns.map((col) => {
                    const validation = row.validations[col.key];
                    const isEditing =
                      editingCell?.rowId === row.id &&
                      editingCell?.key === col.key;

                    return (
                      <td key={col.key} className="px-4 py-2">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEdit();
                                if (e.key === "Escape") cancelEdit();
                              }}
                              autoFocus
                              className="h-8"
                            />
                            <Button size="sm" onClick={saveEdit} className="h-8">
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={cancelEdit}
                              className="h-8"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div
                            onDoubleClick={() =>
                              onCellChange &&
                              startEditing(row.id, col.key, row.data[col.key])
                            }
                            className={cn(
                              "flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors border border-transparent",
                              getCellClass(validation),
                              onCellChange &&
                              "hover:border-muted-foreground/20 cursor-text"
                            )}
                          >
                            <span className="font-mono text-sm flex-1 truncate">
                              {row.data[col.key] !== "" &&
                                row.data[col.key] !== undefined ? (
                                row.data[col.key]
                              ) : (
                                <span className="text-muted-foreground italic">
                                  empty
                                </span>
                              )}
                            </span>
                            {getValidationIcon(validation)}
                          </div>
                        )}

                        {validation?.message &&
                          !validation.isValid &&
                          !isEditing && (
                            <p className="text-xs mt-1 text-muted-foreground px-2">
                              {validation.message}
                            </p>
                          )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>


      {/* Footer with pagination */}
      <div className="p-4 border-t border-border bg-muted/30 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {paginatedRows.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}-
            {Math.min(currentPage * pageSize, filteredRows.length)} of {filteredRows.length} rows
            {filteredRows.length !== rows.length && ` (${rows.length} total)`}
          </p>
          <Select
            value={String(pageSize)}
            onValueChange={(v) => { setPageSize(Number(v)); setCurrentPage(1); }}
          >
            <SelectTrigger className="w-20 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map(size => (
                <SelectItem key={size} value={String(size)}>{size}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Previous
          </Button>
          <div className="flex items-center gap-1 px-2">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "ghost"}
                  size="sm"
                  className="w-8 h-8 p-0"
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};
