"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import {
  AuditLog,
  getAuditLogs,
  clearAuditLogs,
  exportAuditLogsCSV,
  seedAuditLogsIfEmpty,
} from "@/lib/audit";

import {
  ShieldCheck,
  Search,
  Download,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  User,
  Clock,
  Info,
  Filter,
} from "lucide-react";

/* ── Action colour map ── */
const ACTION_STYLES: Record<string, { bg: string; text: string }> = {
  "User Created":       { bg: "bg-green-100",  text: "text-green-700" },
  "User Deleted":       { bg: "bg-red-100",    text: "text-red-700" },
  "Role Changed":       { bg: "bg-blue-100",   text: "text-blue-700" },
  "Course Published":   { bg: "bg-yellow-100", text: "text-yellow-700" },
  "Course Unpublished": { bg: "bg-orange-100", text: "text-orange-700" },
  "Lecture Added":      { bg: "bg-purple-100", text: "text-purple-700" },
  "Lecture Edited":     { bg: "bg-indigo-100", text: "text-indigo-700" },
  "Lecture Deleted":    { bg: "bg-red-50",     text: "text-red-600" },
  "Module Added":       { bg: "bg-teal-100",   text: "text-teal-700" },
  "Module Deleted":     { bg: "bg-rose-100",   text: "text-rose-700" },
  "Assignment Saved":   { bg: "bg-cyan-100",   text: "text-cyan-700" },
  "Alert Sent":         { bg: "bg-amber-100",  text: "text-amber-700" },
  "Login":              { bg: "bg-gray-100",   text: "text-gray-600" },
  "Logout":             { bg: "bg-gray-100",   text: "text-gray-500" },
};

function getActionStyle(action: string) {
  return ACTION_STYLES[action] ?? { bg: "bg-gray-100", text: "text-gray-600" };
}

/* ── Relative time ── */
function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
}

/* ── Unique action types for filter dropdown ── */
function uniqueActions(logs: AuditLog[]) {
  return ["ALL", ...Array.from(new Set(logs.map((l) => l.action))).sort()];
}

const PAGE_SIZE = 15;

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

export default function AuditLogsPage() {
  const { user } = useAuth();

  const [logs, setLogs]         = useState<AuditLog[]>([]);
  const [search, setSearch]     = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [page, setPage]         = useState(1);
  const [toast, setToast]       = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const load = () => {
    seedAuditLogsIfEmpty();
    setLogs(getAuditLogs());
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setPage(1); }, [search, actionFilter]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  /* Filter */
  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const matchAction = actionFilter === "ALL" || l.action === actionFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.performedBy.toLowerCase().includes(q) ||
        l.targetUser.toLowerCase().includes(q) ||
        (l.details ?? "").toLowerCase().includes(q);
      return matchAction && matchSearch;
    });
  }, [logs, search, actionFilter]);

  /* Pagination */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* Export */
  const handleExport = () => {
    const csv  = exportAuditLogsCSV();
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `audit-logs-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported audit_logs.csv");
  };

  /* Clear */
  const handleClear = () => {
    clearAuditLogs();
    setLogs([]);
    setConfirmClear(false);
    showToast("All audit logs cleared");
  };

  const actions = useMemo(() => uniqueActions(logs), [logs]);

  if (!user || user.role !== "ADMIN") return null;

  return (
    <section className="max-w-7xl mx-auto space-y-5">

      {/* ── Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck size={20} className="text-yellow-500" />
            Audit Logs
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {logs.length} total event{logs.length !== 1 ? "s" : ""} recorded
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={load}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            <Download size={13} /> Export CSV
          </button>
          <button
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 text-sm font-medium transition"
          >
            <Trash2 size={13} /> Clear Logs
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Events",    value: logs.length,                                               color: "bg-gray-50 border-gray-200 text-gray-700" },
          { label: "User Actions",    value: logs.filter(l => l.action.startsWith("User")).length,      color: "bg-blue-50 border-blue-200 text-blue-700" },
          { label: "Course Actions",  value: logs.filter(l => l.action.includes("Course") || l.action.includes("Lecture") || l.action.includes("Module")).length, color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
          { label: "Today's Events",  value: logs.filter(l => new Date(l.timestamp).toDateString() === new Date().toDateString()).length, color: "bg-green-50 border-green-200 text-green-700" },
        ].map((s) => (
          <div key={s.label} className={`px-4 py-3 rounded-xl border ${s.color}`}>
            <p className="text-lg font-bold leading-none">{s.value}</p>
            <p className="text-xs mt-0.5 opacity-70">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Table card ── */}
      <Card hover={false}>

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search action, user, email…"
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"
            />
          </div>

          <div className="relative">
            <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="pl-8 pr-4 py-2 rounded-xl border border-black/10 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-yellow-300 min-w-[160px]"
            >
              {actions.map((a) => (
                <option key={a} value={a}>{a === "ALL" ? "All Actions" : a}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Result count */}
        <p className="text-xs text-gray-400 mb-3">
          Showing {paginated.length} of {filtered.length} log{filtered.length !== 1 ? "s" : ""}
        </p>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/5 text-left">
                {["Action", "Performed By", "Target", "Details", "Time"].map((h) => (
                  <th key={h} className="pb-3 pr-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                    No audit logs match your search
                  </td>
                </tr>
              ) : (
                paginated.map((log) => {
                  const style = getActionStyle(log.action);
                  return (
                    <tr key={log.id} className="hover:bg-yellow-50/30 transition">

                      {/* Action badge */}
                      <td className="py-3 pr-4">
                        <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${style.bg} ${style.text}`}>
                          {log.action}
                        </span>
                      </td>

                      {/* Performed by */}
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                            <User size={11} className="text-yellow-600" />
                          </div>
                          <span className="text-gray-600 text-xs truncate max-w-[140px]">
                            {log.performedBy}
                          </span>
                        </div>
                      </td>

                      {/* Target */}
                      <td className="py-3 pr-4 text-xs text-gray-500 max-w-[140px] truncate">
                        {log.targetUser}
                      </td>

                      {/* Details */}
                      <td className="py-3 pr-4">
                        {log.details ? (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Info size={11} className="shrink-0 text-gray-400" />
                            <span className="truncate max-w-[180px]">{log.details}</span>
                          </div>
                        ) : (
                          <span className="text-gray-300 text-xs">—</span>
                        )}
                      </td>

                      {/* Time */}
                      <td className="py-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock size={10} className="shrink-0" />
                            {relTime(log.timestamp)}
                          </span>
                          <span className="text-[10px] text-gray-300">
                            {new Date(log.timestamp).toLocaleString([], {
                              month: "short", day: "numeric",
                              hour: "2-digit", minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-black/5">
            <p className="text-xs text-gray-400">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-1">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded-lg border border-black/10 hover:bg-gray-50 disabled:opacity-30 transition"
              >
                <ChevronLeft size={15} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | "…")[]>((acc, p, i, arr) => {
                  if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push("…");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "…" ? (
                    <span key={`e-${i}`} className="px-1 text-gray-400 text-xs">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p as number)}
                      className={`w-8 h-8 rounded-lg text-xs font-medium transition ${
                        page === p
                          ? "bg-yellow-500 text-white shadow-sm"
                          : "hover:bg-gray-100 text-gray-600"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded-lg border border-black/10 hover:bg-gray-50 disabled:opacity-30 transition"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* ── Confirm clear modal ── */}
      {confirmClear && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-base font-semibold text-gray-900 mb-2">Clear All Logs?</h3>
            <p className="text-sm text-gray-500 mb-5">
              This will permanently delete all audit log entries. This cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm text-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-sm text-white font-medium transition"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl whitespace-nowrap">
          {toast}
        </div>
      )}
    </section>
  );
}