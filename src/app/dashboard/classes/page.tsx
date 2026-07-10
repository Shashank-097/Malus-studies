"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { pushNotification } from "@/lib/notifications";
import { addAuditLog } from "@/lib/audit";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Plus, Trash2, X, Search, LayoutGrid,
  List, Video, Upload, BookOpen, Eye,
} from "lucide-react";

type VideoClass = {
  id: string; title: string; description: string;
  videoUrl: string; subject?: string; duration?: string;
  uploadedBy: string; uploadedAt: string; views: number;
};

const SUBJECTS = ["Mathematics","Science","English","History","Physics","Chemistry","Economics","Computer Science"];

function getYoutubeId(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("?")[0];
    if (u.pathname.includes("/shorts/")) return u.pathname.split("/shorts/")[1].split("?")[0];
    if (u.pathname.includes("/embed/")) return u.pathname.split("/embed/")[1].split("?")[0];
    return u.searchParams.get("v");
  } catch { return null; }
}
const getThumbnail = (url: string) => { const id = getYoutubeId(url); return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : ""; };
const getEmbedUrl  = (url: string) => { const id = getYoutubeId(url); return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : url; };
function relTime(iso: string) {
  const d = Date.now() - new Date(iso).getTime(), m = Math.floor(d/60000);
  if (m<1) return "Just now"; if (m<60) return `${m}m ago`;
  const h = Math.floor(m/60); if (h<24) return `${h}h ago`;
  return `${Math.floor(h/24)}d ago`;
}

function VideoModal({ video, onClose }: { video: VideoClass; onClose: () => void }) {
  const isYt = !!getYoutubeId(video.videoUrl);
  return (
    <motion.div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="w-full max-w-4xl bg-gray-950 rounded-2xl overflow-hidden shadow-2xl"
        initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
          <div>
            <p className="text-white font-semibold text-sm">{video.title}</p>
            {video.subject && <p className="text-white/40 text-xs mt-0.5">{video.subject}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition"><X size={18}/></button>
        </div>
        <div className="aspect-video bg-black">
          {isYt
            ? <iframe src={getEmbedUrl(video.videoUrl)} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
            : <video src={video.videoUrl} controls autoPlay className="w-full h-full" />}
        </div>
        {video.description && (
          <div className="px-5 py-3 border-t border-white/10">
            <p className="text-white/60 text-sm">{video.description}</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function UploadModal({ onClose, onSave }: { onClose: () => void; onSave: (v: Omit<VideoClass,"id"|"uploadedAt"|"views">) => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title:"", description:"", videoUrl:"", subject:"", duration:"" });
  const [error, setError] = useState("");
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>) => setForm({...form,[k]:e.target.value});
  const handleSave = () => {
    if (!form.title.trim()) { setError("Title is required."); return; }
    if (!form.videoUrl.trim()) { setError("Video URL is required."); return; }
    onSave({ ...form, uploadedBy: user?.name ?? user?.email ?? "Unknown" });
    onClose();
  };
  return (
    <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg"
        initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
          <div><h3 className="font-bold text-gray-900">Upload Class Recording</h3>
            <p className="text-xs text-gray-400 mt-0.5">Paste a YouTube link or direct MP4 URL</p></div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16}/></button>
        </div>
        <div className="px-6 py-5 space-y-3">
          {error && <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          {[
            { label:"Title *", key:"title", placeholder:"e.g. Class 10 — Algebra Basics", type:"input" },
            { label:"Video URL *", key:"videoUrl", placeholder:"https://youtube.com/watch?v=...", type:"input" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">{label}</label>
              <input value={(form as any)[key]} onChange={f(key)} placeholder={placeholder}
                className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Subject</label>
              <select value={form.subject} onChange={f("subject")} className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 bg-white">
                <option value="">Select subject</option>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Duration</label>
              <input value={form.duration} onChange={f("duration")} placeholder="e.g. 45 min"
                className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Description</label>
            <textarea value={form.description} onChange={f("description")} placeholder="What does this class cover?" rows={3}
              className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 resize-none" />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-black/5 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-gray-500 hover:bg-gray-100 transition">Cancel</button>
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition">
            <Upload size={14}/> Upload
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function VideoCard({ video, canDelete, onPlay, onDelete }: { video: VideoClass; canDelete: boolean; onPlay: () => void; onDelete: () => void }) {
  const thumb = getThumbnail(video.videoUrl);
  return (
    <motion.div whileHover={{ y: -2 }} className="bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm hover:shadow-md transition-shadow group">
      <div className="relative aspect-video bg-gray-100 cursor-pointer overflow-hidden" onClick={onPlay}>
        {thumb
          ? <img src={thumb} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-yellow-50 to-yellow-100"><Video size={32} className="text-yellow-300"/></div>}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg"><Play size={20} className="text-gray-900 ml-0.5"/></div>
        </div>
        {video.duration && <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">{video.duration}</span>}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 flex-1">{video.title}</h3>
          {canDelete && (
            <button onClick={onDelete} className="p-1 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition shrink-0"><Trash2 size={13}/></button>
          )}
        </div>
        {video.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{video.description}</p>}
        <div className="flex items-center justify-between mt-3">
          <div>{video.subject && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 font-medium">{video.subject}</span>}</div>
          <div className="flex items-center gap-2 text-[10px] text-gray-400">
            <Eye size={10}/>{video.views}<span>·</span>{relTime(video.uploadedAt)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function VideoRow({ video, canDelete, onPlay, onDelete }: { video: VideoClass; canDelete: boolean; onPlay: () => void; onDelete: () => void }) {
  const thumb = getThumbnail(video.videoUrl);
  return (
    <div className="flex items-center gap-4 p-3 rounded-xl hover:bg-yellow-50/40 transition group">
      <div className="relative w-24 h-14 rounded-lg overflow-hidden bg-gray-100 shrink-0 cursor-pointer" onClick={onPlay}>
        {thumb ? <img src={thumb} alt={video.title} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><Video size={16} className="text-gray-300"/></div>}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center"><Play size={14} className="text-white"/></div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 truncate">{video.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {video.subject && <span className="text-[10px] text-yellow-700">{video.subject}</span>}
          {video.duration && <span className="text-[10px] text-gray-400">{video.duration}</span>}
        </div>
      </div>
      <div className="flex items-center gap-3 text-xs text-gray-400 shrink-0">
        <span className="flex items-center gap-1"><Eye size={11}/>{video.views}</span>
        <span>{relTime(video.uploadedAt)}</span>
        {canDelete && <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition"><Trash2 size={13}/></button>}
      </div>
    </div>
  );
}

export default function VideoLibraryPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<VideoClass[]>([]);
  const [playing, setPlaying] = useState<VideoClass | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"grid"|"list">("grid");
  const [toast, setToast] = useState<string|null>(null);
  const canManage = user?.role === "ADMIN" || user?.role === "TEACHER";
  const canDelete = user?.role === "ADMIN";

  useEffect(() => { const s = localStorage.getItem("videoClasses"); if (s) setVideos(JSON.parse(s)); }, []);
  const save = (d: VideoClass[]) => { localStorage.setItem("videoClasses", JSON.stringify(d)); setVideos(d); };
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleUpload = (form: Omit<VideoClass,"id"|"uploadedAt"|"views">) => {
    const v: VideoClass = { ...form, id: crypto.randomUUID(), uploadedAt: new Date().toISOString(), views: 0 };
    save([v, ...videos]);
    pushNotification("New class recording", `"${form.title}" has been uploaded.`, "info");
    addAuditLog({ action: "Lecture Added", performedBy: user?.email ?? "unknown", targetUser: form.title, details: form.subject });
    showToast("Video uploaded");
  };
  const handleDelete = (id: string) => {
    const v = videos.find((x) => x.id === id);
    save(videos.filter((x) => x.id !== id));
    if (v) { addAuditLog({ action: "Lecture Deleted", performedBy: user?.email ?? "unknown", targetUser: v.title }); showToast(`"${v.title}" deleted`); }
  };
  const handlePlay = (v: VideoClass) => {
    const updated = videos.map((x) => x.id === v.id ? { ...x, views: x.views + 1 } : x);
    save(updated); setPlaying({ ...v, views: v.views + 1 });
  };

  const allSubjects = useMemo(() => ["ALL", ...Array.from(new Set(videos.map((v) => v.subject).filter(Boolean) as string[]))], [videos]);
  const filtered = useMemo(() => videos.filter((v) => {
    const ms = subjectFilter === "ALL" || v.subject === subjectFilter;
    const q = search.toLowerCase();
    const mq = !q || v.title.toLowerCase().includes(q) || (v.description ?? "").toLowerCase().includes(q) || (v.subject ?? "").toLowerCase().includes(q);
    return ms && mq;
  }), [videos, search, subjectFilter]);
  const totalViews = videos.reduce((s, v) => s + v.views, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2"><Video size={20} className="text-yellow-500"/> Video Library</h1>
            <p className="text-sm text-gray-400 mt-0.5">{videos.length} recording{videos.length !== 1 ? "s" : ""} · {totalViews} total views</p>
          </div>
          {canManage && (
            <button onClick={() => setShowUpload(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition shadow-sm">
              <Plus size={15}/> Upload Recording
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label:"Total Videos", value:videos.length, icon:Video,   color:"bg-yellow-50 border-yellow-200 text-yellow-700" },
            { label:"Total Views",  value:totalViews,    icon:Eye,     color:"bg-blue-50 border-blue-200 text-blue-700" },
            { label:"Subjects",     value:allSubjects.length - 1, icon:BookOpen, color:"bg-green-50 border-green-200 text-green-700" },
          ].map((s) => (
            <div key={s.label} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${s.color}`}>
              <s.icon size={16} className="shrink-0"/>
              <div><p className="text-lg font-bold leading-none">{s.value}</p><p className="text-xs mt-0.5 opacity-70">{s.label}</p></div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search videos…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {allSubjects.map((s) => (
              <button key={s} onClick={() => setSubjectFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${subjectFilter===s ? "bg-yellow-500 text-white" : "bg-white border border-black/10 text-gray-500 hover:bg-gray-50"}`}>
                {s === "ALL" ? "All" : s}
              </button>
            ))}
          </div>
          <div className="flex border border-black/10 rounded-xl overflow-hidden">
            <button onClick={() => setViewMode("grid")} className={`px-3 py-2 transition ${viewMode==="grid" ? "bg-yellow-500 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}><LayoutGrid size={15}/></button>
            <button onClick={() => setViewMode("list")} className={`px-3 py-2 transition ${viewMode==="list" ? "bg-yellow-500 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}><List size={15}/></button>
          </div>
        </div>

        {/* Grid / List */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-yellow-50 flex items-center justify-center mb-4"><Video size={28} className="text-yellow-300"/></div>
            <p className="text-gray-500 font-medium">No recordings found</p>
            <p className="text-sm text-gray-400 mt-1">{search ? "Try a different search term" : "Upload your first class recording"}</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((v) => <VideoCard key={v.id} video={v} canDelete={canDelete} onPlay={() => handlePlay(v)} onDelete={() => handleDelete(v.id)}/>)}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-black/5 shadow-sm divide-y divide-black/5">
            {filtered.map((v) => <VideoRow key={v.id} video={v} canDelete={canDelete} onPlay={() => handlePlay(v)} onDelete={() => handleDelete(v.id)}/>)}
          </div>
        )}
      </div>

      <AnimatePresence>
        {playing && <VideoModal video={playing} onClose={() => setPlaying(null)}/>}
        {showUpload && <UploadModal onClose={() => setShowUpload(false)} onSave={handleUpload}/>}
      </AnimatePresence>

      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl">{toast}</div>}
    </DashboardLayout>
  );
}