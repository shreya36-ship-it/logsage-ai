import { useEffect, useState } from "react";
import {
  FileText,
  AlertTriangle,
  AlertOctagon,
  Flame,
  UploadCloud,
  Server,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { PageContainer } from "@/components/layout/PageContainer";
import { StatCard } from "@/components/dashboard/StatCard";
import { ChartCard } from "@/components/dashboard/ChartCard";
import { LoadingSkeleton } from "@/components/dashboard/LoadingSkeleton";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { fetchDashboard } from "@/services/dashboardService";
import type { DashboardResponse } from "@/types";

const LEVEL_COLORS: Record<string, string> = {
  DEBUG: "#64748B",
  INFO: "#3B82F6",
  WARNING: "#F59E0B",
  ERROR: "#EF4444",
  CRITICAL: "#B91C1C",
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(() => setError("Couldn't load dashboard data. Is the backend running?"))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Observability Dashboard</h1>
        <p className="text-sm text-slate-400">Real-time overview across every ingested log source</p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <LoadingSkeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            <StatCard label="Total Logs" value={data?.metrics.total_logs ?? 0} icon={FileText} tone="primary" delay={0} />
            <StatCard label="Errors" value={data?.metrics.total_errors ?? 0} icon={AlertTriangle} tone="danger" delay={0.05} />
            <StatCard label="Warnings" value={data?.metrics.total_warnings ?? 0} icon={AlertOctagon} tone="warning" delay={0.1} />
            <StatCard label="Critical" value={data?.metrics.total_critical ?? 0} icon={Flame} tone="danger" delay={0.15} />
            <StatCard label="Uploads" value={data?.metrics.upload_count ?? 0} icon={UploadCloud} tone="success" delay={0.2} />
            <StatCard
              label="Most Affected"
              value={data?.metrics.most_affected_service ?? "—"}
              icon={Server}
              tone="neutral"
              delay={0.25}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Errors by Hour">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.errors_by_hour ?? []}>
                  <defs>
                    <linearGradient id="errorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="label" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)" }} />
                  <Area type="monotone" dataKey="value" stroke="#EF4444" fill="url(#errorGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Warnings by Hour">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.warnings_by_hour ?? []}>
                  <defs>
                    <linearGradient id="warnGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="label" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)" }} />
                  <Area type="monotone" dataKey="value" stroke="#F59E0B" fill="url(#warnGradient)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Log Level Distribution">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.log_level_distribution ?? []}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {(data?.log_level_distribution ?? []).map((entry) => (
                      <Cell key={entry.label} fill={LEVEL_COLORS[entry.label] ?? "#3B82F6"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)" }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Top Error Types">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.top_error_types ?? []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                  <XAxis type="number" stroke="#64748B" fontSize={12} allowDecimals={false} />
                  <YAxis type="category" dataKey="label" stroke="#64748B" fontSize={11} width={90} />
                  <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)" }} />
                  <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Service Health</CardTitle>
              </CardHeader>
              <div className="space-y-3">
                {(data?.service_health ?? []).length === 0 && (
                  <p className="text-sm text-slate-500">No service activity in the last 24h.</p>
                )}
                {(data?.service_health ?? []).map((s) => (
                  <div key={s.service} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-200">{s.service}</p>
                      <p className="text-xs text-slate-500">
                        {s.error_count} errors &middot; {s.warning_count} warnings
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-success"
                          style={{ width: `${s.health_score}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{s.health_score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <div className="space-y-2">
                {(data?.recent_activity ?? []).length === 0 && (
                  <p className="text-sm text-slate-500">Nothing to show yet — upload a log file to get started.</p>
                )}
                {(data?.recent_activity ?? []).map((line, i) => (
                  <p key={i} className="truncate text-xs font-mono text-slate-400">
                    {line}
                  </p>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </PageContainer>
  );
}
