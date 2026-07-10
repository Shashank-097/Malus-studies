"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { pushNotification } from "@/lib/notifications";
import { addAuditLog } from "@/lib/audit";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio, Play, X, Copy, Check, ExternalLink,
  Clock, Users, StopCircle, Plus, History, Link,
} from "lucide-react";

type LiveClass = {
  id: string; title: string; meetingUrl: string; platform: string;
  startedBy: string; startedAt: string; joinCount: number;
};
type HistoryEntry = LiveClass & { endedAt: string };

const PLATFORMS = ["Google Meet", "Zoom", "Microsoft Teams", "Custom Link"];

function getPlatformColor(p: string) {
  if (p.includes("Meet"))   return "bg-green-50 text-green-700 border-green-200";
  if (p.includes("Zoom"))   return "bg-blue-50 text-blue-700 border-blue-200";
  if (p.includes("Teams"))  return "bg-purple-50 text-purple-700 border-purple-200";
  return "bg-gray-50 text-gray-600 border-gray-200";
}

/* ── Elapsed timer ── */
function useElapsed(startedAt: string | null) {
  const [elapsed, setElapsed] = useState("00:00");
  useEffect(() => {
    if (!startedAt) return;
    const tick = () => {
      const s = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      const m = Math.floor(s / 60), sec = s % 60;
      setElapsed(`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}:${String(sec).padStart(2,"0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return elapsed;
}

/* ── Start Modal ── */
function StartModal({ onClose, onStart }: { onClose: () => void; onStart: (title: string, url: string, platform: string) => void }) {
  const [form, setForm] = useState({ title: "", meetingUrl: "", platform: "Google Meet" });
  const [err, setErr] = useState("");
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const handle = () => {
    if (!form.title.trim()) { setErr("Class title is required."); return; }
    if (!form.meetingUrl.trim()) { setErr("Meeting link is required."); return; }
    onStart(form.title.trim(), form.meetingUrl.trim(), form.platform);
    onClose();
  };
  return (
    <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
        initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
          <div>
            <h3 className="font-bold text-gray-900">Start Live Class</h3>
            <p className="text-xs text-gray-400 mt-0.5">Students will see the join link immediately</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16}/></button>
        </div>
        <div className="px-6 py-5 space-y-3">
          {err && <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{err}</p>}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Class Title *</label>
            <input value={form.title} onChange={f("title")} placeholder="e.g. Class 10 — Live Doubt Session"
              className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"/>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Platform</label>
            <select value={form.platform} onChange={f("platform")} className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-300 bg-white">
              {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Meeting Link *</label>
            <input value={form.meetingUrl} onChange={f("meetingUrl")} placeholder="https://meet.google.com/..."
              className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"/>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-black/5 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-gray-500 hover:bg-gray-100 transition">Cancel</button>
          <button onClick={handle} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition">
            <Radio size={14}/> Go Live
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

export default function LiveClassPage() {
  const { user } = useAuth();
  const [liveClass, setLiveClass] = useState<LiveClass | null>(null);
  const [history, setHistory]     = useState<HistoryEntry[]>([]);
  const [showForm, setShowForm]   = useState(false);
  const [copied, setCopied]       = useState(false);
  const [toast, setToast]         = useState<string | null>(null);
  const elapsed = useElapsed(liveClass?.startedAt ?? null);
  const canManage = user?.role === "ADMIN" || user?.role === "TEACHER";

  useEffect(() => {
    const lc = localStorage.getItem("liveClass");
    if (lc) setLiveClass(JSON.parse(lc));
    const h = localStorage.getItem("liveClassHistory");
    if (h) setHistory(JSON.parse(h));
  }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const startClass = (title: string, meetingUrl: string, platform: string) => {
    const cls: LiveClass = {
      id: crypto.randomUUID(), title, meetingUrl, platform,
      startedBy: user?.name ?? user?.email ?? "Teacher",
      startedAt: new Date().toISOString(), joinCount: 0,
    };
    localStorage.setItem("liveClass", JSON.stringify(cls));
    setLiveClass(cls);
    pushNotification("🔴 Live class started", `"${title}" is now live. Join now!`, "info");
    addAuditLog({ action: "Course Published", performedBy: user?.email ?? "unknown", targetUser: title, details: `Platform: ${platform}` });
    showToast("Live class started!");
  };

  const endClass = () => {
    if (!liveClass) return;
    const entry: HistoryEntry = { ...liveClass, endedAt: new Date().toISOString() };
    const updated = [entry, ...history].slice(0, 20);
    localStorage.setItem("liveClassHistory", JSON.stringify(updated));
    setHistory(updated);
    localStorage.removeItem("liveClass");
    setLiveClass(null);
    pushNotification("Live class ended", `"${liveClass.title}" has ended.`, "warning");
    addAuditLog({ action: "Course Unpublished", performedBy: user?.email ?? "unknown", targetUser: liveClass.title });
    showToast("Live class ended");
  };

  const copyLink = () => {
    if (!liveClass) return;
    navigator.clipboard.writeText(liveClass.meetingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast("Link copied!");
  };

  const trackJoin = () => {
    if (!liveClass) return;
    const updated = { ...liveClass, joinCount: liveClass.joinCount + 1 };
    localStorage.setItem("liveClass", JSON.stringify(updated));
    setLiveClass(updated);
  };

  function elapsedFromRange(start: string, end: string) {
    const s = Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000);
    const m = Math.floor(s / 60);
    return `${Math.floor(m / 60)}h ${m % 60}m`;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Radio size={20} className="text-green-500"/> Live Class
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">
              {liveClass ? "A live session is in progress" : "No live session running"}
            </p>
          </div>
          {canManage && !liveClass && (
            <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition shadow-sm">
              <Plus size={15}/> Start Live Class
            </button>
          )}
          {canManage && liveClass && (
            <button onClick={endClass} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition shadow-sm">
              <StopCircle size={15}/> End Session
            </button>
          )}
        </div>

        {/* LIVE NOW CARD */}
        {liveClass ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse"/> LIVE NOW
                  </span>
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getPlatformColor(liveClass.platform)}`}>
                    {liveClass.platform}
                  </span>
                </div>
                <h2 className="text-2xl font-bold">{liveClass.title}</h2>
                <p className="text-green-100 text-sm mt-1">Started by {liveClass.startedBy}</p>
              </div>
              <div className="flex items-center gap-6 text-center">
                <div>
                  <p className="text-3xl font-mono font-bold">{elapsed}</p>
                  <p className="text-green-200 text-xs mt-1 flex items-center gap-1 justify-center"><Clock size={10}/> Duration</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">{liveClass.joinCount}</p>
                  <p className="text-green-200 text-xs mt-1 flex items-center gap-1 justify-center"><Users size={10}/> Joined</p>
                </div>
              </div>
            </div>

            {/* Link + actions */}
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2.5">
                <Link size={14} className="text-green-200 shrink-0"/>
                <span className="text-sm text-white/80 truncate flex-1">{liveClass.meetingUrl}</span>
              </div>
              <button onClick={copyLink} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-sm font-medium transition">
                {copied ? <><Check size={14}/> Copied!</> : <><Copy size={14}/> Copy Link</>}
              </button>
              <a href={liveClass.meetingUrl} target="_blank" onClick={trackJoin}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-green-700 text-sm font-semibold hover:bg-green-50 transition">
                <ExternalLink size={14}/> Join Class
              </a>
            </div>
          </motion.div>
        ) : (
          /* NO LIVE CLASS */
          <div className="flex flex-col items-center py-16 text-center bg-white rounded-2xl border border-black/5 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center mb-4"><Radio size={28} className="text-green-300"/></div>
            <p className="text-gray-600 font-semibold">No live session right now</p>
            <p className="text-sm text-gray-400 mt-1">
              {canManage ? "Start a live class and students will be notified immediately." : "Check back later — your teacher will start a live session here."}
            </p>
            {canManage && (
              <button onClick={() => setShowForm(true)} className="mt-4 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition">
                <Play size={14}/> Start Now
              </button>
            )}
          </div>
        )}

        {/* HISTORY */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl border border-black/5 shadow-sm">
            <div className="px-5 py-4 border-b border-black/5 flex items-center gap-2">
              <History size={15} className="text-gray-400"/>
              <h3 className="text-sm font-semibold text-gray-800">Past Sessions</h3>
              <span className="ml-auto text-xs text-gray-400">{history.length} session{history.length !== 1 ? "s" : ""}</span>
            </div>
            <div className="divide-y divide-black/5">
              {history.map((h) => (
                <div key={h.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                    <Radio size={14} className="text-gray-400"/>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{h.title}</p>
                    <p className="text-xs text-gray-400">{h.startedBy} · {new Date(h.startedAt).toLocaleDateString([], { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit" })}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-gray-600">{elapsedFromRange(h.startedAt, h.endedAt)}</p>
                    <p className="text-[10px] text-gray-400 flex items-center gap-1 justify-end mt-0.5"><Users size={9}/>{h.joinCount} joined</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && <StartModal onClose={() => setShowForm(false)} onStart={startClass}/>}
      </AnimatePresence>

      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl">{toast}</div>}
    </DashboardLayout>
  );
}