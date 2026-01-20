import { useMemo } from "react";
import { BarChart3, TrendingUp, FileCheck, AlertCircle, CheckCircle2, AlertTriangle, PieChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ParsedColumn } from "@/lib/excelParser";
import { RowValidation, ValidationStats } from "@/lib/validation";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPie, Pie, Cell, Legend } from "recharts";

interface DashboardProps {
  stats: ValidationStats;
  columns: ParsedColumn[];
  rows: RowValidation[];
  versionCount: number;
  lastUpdated: Date;
}

const COLORS = {
  valid: 'hsl(var(--success))',
  error: 'hsl(var(--destructive))',
  warning: 'hsl(var(--warning))',
  primary: 'hsl(var(--primary))',
  secondary: 'hsl(var(--secondary))',
};

export const Dashboard = ({ stats, columns, rows, versionCount, lastUpdated }: DashboardProps) => {
  const validPercentage = stats.totalRows > 0 ? Math.round((stats.validRows / stats.totalRows) * 100) : 0;

  // Column type distribution
  const columnTypeData = useMemo(() => {
    const typeCounts: Record<string, number> = {};
    columns.forEach(col => {
      typeCounts[col.type] = (typeCounts[col.type] || 0) + 1;
    });
    return Object.entries(typeCounts).map(([name, value]) => ({ name, value }));
  }, [columns]);

  // Error distribution by column
  const errorsByColumn = useMemo(() => {
    const counts: Record<string, { errors: number; warnings: number }> = {};
    columns.forEach(col => {
      counts[col.label] = { errors: 0, warnings: 0 };
    });

    rows.forEach(row => {
      Object.entries(row.validations).forEach(([key, val]) => {
        const col = columns.find(c => c.key === key);
        if (col && !val.isValid) {
          if (val.type === 'error') counts[col.label].errors++;
          if (val.type === 'warning') counts[col.label].warnings++;
        }
      });
    });

    return Object.entries(counts)
      .map(([name, { errors, warnings }]) => ({ name, errors, warnings }))
      .filter(item => item.errors > 0 || item.warnings > 0);
  }, [columns, rows]);

  // Data quality pie
  const qualityData = [
    { name: 'Valid', value: stats.validRows, color: COLORS.valid },
    { name: 'Errors', value: stats.errorRows, color: COLORS.error },
    { name: 'Warnings', value: stats.warningRows - stats.errorRows > 0 ? stats.warningRows : 0, color: COLORS.warning },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Records
            </CardTitle>
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.totalRows.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {columns.length} columns detected
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Valid Records
            </CardTitle>
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle2 className="h-4 w-4 text-success" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{stats.validRows.toLocaleString()}</div>
            <div className="flex items-center gap-2 mt-1">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-success rounded-full transition-all duration-500"
                  style={{ width: `${validPercentage}%` }}
                />
              </div>
              <span className="text-sm text-success font-medium">{validPercentage}%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Issues Found
            </CardTitle>
            <div className="p-2 rounded-lg bg-destructive/10">
              <AlertCircle className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {(stats.totalErrors + stats.totalWarnings).toLocaleString()}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-xs flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-destructive" />
                {stats.totalErrors} errors
              </span>
              <span className="text-xs flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-warning" />
                {stats.totalWarnings} warnings
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Versions
            </CardTitle>
            <div className="p-2 rounded-lg bg-secondary/10">
              <TrendingUp className="h-4 w-4 text-secondary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{versionCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Last updated {formatTimeAgo(lastUpdated)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Quality Pie Chart */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-5 h-5 text-primary" />
              Data Quality Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={qualityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {qualityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Issues by Column */}
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Issues by Column
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {errorsByColumn.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={errorsByColumn} barSize={70} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />

                    <XAxis dataKey="name" type="category" fontSize={12} />
                    <YAxis type="number" />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />

                    <Bar dataKey="errors" fill={COLORS.error} name="Errors" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="warnings" fill={COLORS.warning} name="Warnings" radius={[4, 4, 0, 0]} />
                  </BarChart>

                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-2 text-success" />
                    <p>No issues found!</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Column Types */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            Detected Column Types
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {columns.map(col => (
              <div
                key={col.key}
                className="p-4 rounded-lg bg-muted/50 border border-border/50"
              >
                <p className="font-medium text-foreground truncate" title={col.label}>
                  {col.label}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary">
                    {col.type}
                  </span>
                  {col.required && (
                    <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                      required
                    </span>
                  )}
                  {col.isPrimaryKey && (
                    <span className="text-xs px-2 py-0.5 rounded bg-secondary/10 text-secondary">
                      PK
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Supported Data Types */}
      <Card className="border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-primary" />
            Common Types & Data Type Validation
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">Validates data format in each column</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { type: 'Text / String', icon: '📝' },
              { type: 'Integer', icon: '🔢' },
              { type: 'Decimal / Float', icon: '💯' },
              { type: 'Date', icon: '📅' },
              { type: 'DateTime', icon: '🕐' },
              { type: 'Boolean (Yes/No, True/False)', icon: '☑️' },
              { type: 'Email', icon: '✉️' },
              { type: 'Phone number', icon: '📞' },
              { type: 'Currency', icon: '💰' },
              { type: 'Percentage', icon: '%' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg bg-card border border-border/50 hover:border-primary/50 transition-colors"
              >
                <p className="text-2xl mb-2">{item.icon}</p>
                <p className="text-sm font-medium text-foreground">{item.type}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}
