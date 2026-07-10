"use client";

import { useEffect, useState, useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, BellOff, CheckCheck, Trash2, X,
  CheckCircle2, AlertTriangle, Info, Zap,
  BookOpen, Video, ClipboardList, Radio,
  Settings, Search, Filter, SlidersHorizontal,
} from "lucide-react";
import {
  Notification,
  getNotifications,
  markRead,
  markAllRead,
  deleteNotification,
  clearAllNotifications,
  seedNotificationsIfEmpty,
} from "@/lib/notifications";

/* ── Type config ── */
const TYPE_CONFIG: Record<string, {
  icon: React.ComponentType<any>;
  iconCls: string; bg: string; border: string;
  dot: string; label: string;
}> = {
  success: { icon: CheckCircle2,   iconCls: "text-green-600",  bg: "bg-green-50",  border: "border-green-100",  dot: "bg-green-400",  label: "Success"  },
  info:    { icon: Info,           iconCls: "text-blue-500",   bg: "bg-blue-50",   border: "border-blue-100",   dot: "bg-blue-400",   label: "Info"     },
  warning: { icon: AlertTriangle,  iconCls: "text-yellow-500", bg: "bg-yellow-50", border: "border-yellow-100", dot: "bg-yellow-400", label: "Warning"  },
  error:   { icon: AlertTriangle,  iconCls: "text-red-500",    bg: "bg-red-50",    border: "border-red-100",    dot: "bg-red-400",    label: "Error"    },
};

/* ── Category icons (based on title keywords) ── */
function getCategoryIcon(title: string) {
  const t = title.toLowerCase();
  if (t.includes("quiz") || t.includes("assignment")) return ClipboardList;
  if (t.includes("video") || t.includes("class recording") || t.includes("lecture")) return Video;
  if (t.includes("live")) return Radio;
  if (t.includes("course") || t.includes("enroll")) return BookOpen;
  if (t.includes("subscription") || t.includes("plan")) return Zap;
  return Bell;
}

/* ── Relative time ── */
function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  if (hrs < 48)  return "Yesterday";
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

/* ── Group notifications by date ── */
function groupByDate(notifs: Notification[]): Record<string, Notification[]> {
  const groups: Record<string, Notification[]> = {};
  notifs.forEach((n) => {
    const d = new Date(n.time);
    const today    = new Date(); today.setHours(0,0,0,0);
    const yest     = new Date(today); yest.setDate(yest.getDate() - 1);
    const nDate    = new Date(d); nDate.setHours(0,0,0,0);
    let label: string;
    if (nDate.getTime() === today.getTime()) label = "Today";
    else if (nDate.getTime() === yest.getTime()) label = "Yesterday";
    else label = d.toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" });
    if (!groups[label]) groups[label] = [];
    groups[label].push(n);
  });
  return groups;
}

/* ── Single notification card ── */
function NotifCard({
  notif, onRead, onDelete, index,
}: {
  notif: Notification; onRead: () => void; onDelete: () => void; index: number;
}) {
  const cfg = TYPE_CONFIG[notif.type] ?? TYPE_CONFIG.info;
  const Icon = cfg.icon;
  const CatIcon = getCategoryIcon(notif.title);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      onClick={onRead}
      className={`relative flex items-start gap-4 rounded-2xl p-4 border transition-all cursor-pointer group
        ${notif.read
          ? "bg-white border-black/5 hover:bg-gray-50"
          : `${cfg.bg} ${cfg.border} shadow-sm hover:shadow-md`
        }`}
    >
      {/* Unread indicator */}
      {!notif.read && (
        <motion.span
          layoutId={`dot-${notif.id}`}
          className={`absolute top-4 right-14 w-2 h-2 rounded-full ${cfg.dot}`}
        />
      )}

      {/* Icon cluster */}
      <div className="relative shrink-0">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition
          ${notif.read ? "bg-gray-100" : cfg.bg}`}>
          <Icon size={20} className={notif.read ? "text-gray-400" : cfg.iconCls}/>
        </div>
        {/* Category badge */}
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white border border-black/5 flex items-center justify-center shadow-sm">
          <CatIcon size={10} className="text-gray-500"/>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-semibold leading-snug ${notif.read ? "text-gray-600" : "text-gray-900"}`}>
            {notif.title}
          </p>
          <span className={`text-[10px] shrink-0 mt-0.5 ${notif.read ? "text-gray-300" : "text-gray-400"}`}>
            {relTime(notif.time)}
          </span>
        </div>
        <p className={`text-xs mt-0.5 leading-relaxed ${notif.read ? "text-gray-400" : "text-gray-600"}`}>
          {notif.message}
        </p>

        {/* Type badge */}
        <div className="flex items-center gap-2 mt-2">
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
            notif.read ? "bg-gray-100 text-gray-400" : `${cfg.bg} ${cfg.iconCls}`
          }`}>
            {cfg.label}
          </span>
          {!notif.read && (
            <span className="text-[10px] text-gray-400">Tap to mark read</span>
          )}
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        className="opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-white text-gray-300 hover:text-red-500 shrink-0 self-start mt-0.5"
        title="Delete"
      >
        <X size={14}/>
      </button>
    </motion.div>
  );
}

/* ── Empty state ── */
function EmptyState({ filtered }: { filtered: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center py-20 text-center">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-yellow-50 to-yellow-100 flex items-center justify-center mb-5 shadow-sm">
        <BellOff size={32} className="text-yellow-300"/>
      </div>
      <p className="text-base font-semibold text-gray-700">
        {filtered ? "No matching notifications" : "You're all caught up!"}
      </p>
      <p className="text-sm text-gray-400 mt-1 max-w-xs">
        {filtered ? "Try changing your filter or search term." : "New notifications from classes, quizzes, and system alerts will appear here."}
      </p>
    </motion.div>
  );
}

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

type FilterType = "all" | "unread" | "success" | "info" | "warning" | "error";

export default function NotificationsPage() {
  const [notifs, setNotifs]       = useState<Notification[]>([]);
  const [filter, setFilter]       = useState<FilterType>("all");
  const [search, setSearch]       = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [toast, setToast]         = useState<string | null>(null);

  const load = () => { seedNotificationsIfEmpty(); setNotifs(getNotifications()); };
  useEffect(() => { load(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleRead    = (id: string) => { markRead(id); load(); };
  const handleDelete  = (id: string) => { deleteNotification(id); load(); showToast("Notification removed"); };
  const handleMarkAll = () => { markAllRead(); load(); showToast("All notifications marked as read"); };
  const handleClear   = () => { clearAllNotifications(); load(); setConfirmClear(false); showToast("All notifications cleared"); };

  /* Derived */
  const unreadCount = notifs.filter((n) => !n.read).length;

  const displayed = useMemo(() => {
    let list = notifs;
    if (filter === "unread") list = list.filter((n) => !n.read);
    else if (filter !== "all") list = list.filter((n) => n.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((n) =>
        n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q)
      );
    }
    return list;
  }, [notifs, filter, search]);

  const grouped = useMemo(() => groupByDate(displayed), [displayed]);
  const groupKeys = Object.keys(grouped);

  /* Stats per type */
  const typeCounts = useMemo(() => ({
    success: notifs.filter((n) => n.type === "success").length,
    info:    notifs.filter((n) => n.type === "info").length,
    warning: notifs.filter((n) => n.type === "warning").length,
    error:   notifs.filter((n) => n.type === "error").length,
  }), [notifs]);

  const isFiltered = filter !== "all" || !!search.trim();

  const FILTER_TABS: { key: FilterType; label: string; count?: number; color: string }[] = [
    { key: "all",     label: "All",     count: notifs.length,       color: "bg-gray-900 text-white" },
    { key: "unread",  label: "Unread",  count: unreadCount,         color: "bg-blue-500 text-white" },
    { key: "success", label: "Success", count: typeCounts.success,  color: "bg-green-500 text-white" },
    { key: "info",    label: "Info",    count: typeCounts.info,     color: "bg-blue-400 text-white" },
    { key: "warning", label: "Warning", count: typeCounts.warning,  color: "bg-yellow-500 text-white" },
    { key: "error",   label: "Error",   count: typeCounts.error,    color: "bg-red-500 text-white" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-5">

        {/* ── Header ── */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Bell size={20} className="text-yellow-500"/>
              Notifications
              {unreadCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-semibold">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {unreadCount > 0 ? `${unreadCount} unread · ${notifs.length} total` : "You're all caught up!"}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {unreadCount > 0 && (
              <button onClick={handleMarkAll}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-green-50 hover:bg-green-100 text-green-600 transition">
                <CheckCheck size={13}/> Mark all read
              </button>
            )}
            {notifs.length > 0 && (
              <button onClick={() => setConfirmClear(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-red-50 hover:bg-red-100 text-red-500 transition">
                <Trash2 size={13}/> Clear all
              </button>
            )}
          </div>
        </div>

        {/* ── Stats bar ── */}
        {notifs.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "Unread",   value: unreadCount,         color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Success",  value: typeCounts.success,  color: "bg-green-50 border-green-100 text-green-700" },
              { label: "Warning",  value: typeCounts.warning,  color: "bg-yellow-50 border-yellow-100 text-yellow-700" },
              { label: "Alerts",   value: typeCounts.error,    color: "bg-red-50 border-red-100 text-red-600" },
            ].map((s) => (
              <div key={s.label} className={`text-center px-2 py-2.5 rounded-xl border ${s.color}`}>
                <p className="text-lg font-bold leading-none">{s.value}</p>
                <p className="text-[10px] mt-0.5 opacity-70">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* ── Search ── */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 bg-white"/>
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X size={13}/>
            </button>
          )}
        </div>

        {/* ── Filter tabs ── */}
        <div className="flex gap-1.5 flex-wrap">
          {FILTER_TABS.map((tab) => (
            <button key={tab.key} onClick={() => setFilter(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                filter === tab.key
                  ? tab.color + " shadow-sm"
                  : "bg-white border border-black/10 text-gray-500 hover:bg-gray-50"
              }`}>
              {tab.label}
              {(tab.count ?? 0) > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  filter === tab.key ? "bg-white/20" : "bg-black/5"
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Notifications grouped by date ── */}
        {displayed.length === 0 ? (
          <EmptyState filtered={isFiltered}/>
        ) : (
          <div className="space-y-6">
            {groupKeys.map((dateLabel) => (
              <div key={dateLabel}>
                {/* Date divider */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-px flex-1 bg-black/5"/>
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{dateLabel}</span>
                  <div className="h-px flex-1 bg-black/5"/>
                </div>

                {/* Cards */}
                <div className="space-y-2.5">
                  <AnimatePresence mode="popLayout">
                    {grouped[dateLabel].map((n, i) => (
                      <NotifCard
                        key={n.id}
                        notif={n}
                        index={i}
                        onRead={() => handleRead(n.id)}
                        onDelete={() => handleDelete(n.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Result count when filtering */}
        {isFiltered && displayed.length > 0 && (
          <p className="text-xs text-center text-gray-400">
            Showing {displayed.length} of {notifs.length} notification{notifs.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* ── Confirm clear modal ── */}
      <AnimatePresence>
        {confirmClear && (
          <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full"
              initial={{ scale: 0.95, y: 12 }} animate={{ scale: 1, y: 0 }}>
              <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
                <Trash2 size={20} className="text-red-500"/>
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Clear All Notifications?</h3>
              <p className="text-sm text-gray-500 mb-5">
                All {notifs.length} notification{notifs.length !== 1 ? "s" : ""} will be permanently deleted. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmClear(false)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm text-gray-700 font-medium transition">
                  Cancel
                </button>
                <button onClick={handleClear}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-sm text-white font-semibold transition">
                  Clear All
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Toast ── */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl whitespace-nowrap flex items-center gap-2">
            <CheckCircle2 size={14} className="text-green-400"/>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}