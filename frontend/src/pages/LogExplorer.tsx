import { useEffect, useState } from "react";
import { Search, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { LevelBadge } from "@/components/ui/Badge";
import { fetchLogs, deleteLog, LogFilters } from "@/services/logService";
import type { LogEntry } from "@/types";

const LEVELS = ["", "DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"];
const PAGE_SIZE = 25;

export default function LogExplorer() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<LogFilters>({});

  async function load(currentPage = page, currentFilters = filters) {
    setIsLoading(true);
    try {
      const response = await fetchLogs({ ...currentFilters, page: currentPage, page_size: PAGE_SIZE });
      setLogs(response.items);
      setTotal(response.total);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load(1, filters);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.level, filters.service, filters.keyword]);

  useEffect(() => {
    load(page, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleDelete(id: string) {
    await deleteLog(id);
    load(page, filters);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <PageContainer>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50">Log Explorer</h1>
        <p className="text-sm text-slate-400">{total} log entries matched</p>
      </div>

      <Card className="mb-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
            <Input
              placeholder="Search message, request ID..."
              className="pl-9"
              onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value || undefined }))}
            />
          </div>
          <Input
            placeholder="Filter by service"
            onChange={(e) => setFilters((f) => ({ ...f, service: e.target.value || undefined }))}
          />
          <select
            className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value || undefined }))}
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl} className="bg-card">
                {lvl || "All levels"}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/5 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            )}
            {!isLoading && logs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No logs found. Try adjusting filters or upload a file first.
                </td>
              </tr>
            )}
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-white/5 hover:bg-white/[0.03]">
                <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-400">
                  {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
                </td>
                <td className="px-4 py-2.5">
                  <LevelBadge level={log.level} />
                </td>
                <td className="px-4 py-2.5 text-slate-300">{log.service ?? "—"}</td>
                <td className="max-w-md truncate px-4 py-2.5 text-slate-300">{log.message}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{log.ip_address ?? "—"}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => handleDelete(log.id)}
                    className="text-slate-500 hover:text-danger"
                    aria-label="Delete log"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-slate-500">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft size={15} />
            Prev
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <ChevronRight size={15} />
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
