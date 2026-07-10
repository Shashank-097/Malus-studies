"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { pushNotification } from "@/lib/notifications";
import { addAuditLog } from "@/lib/audit";
import { motion, AnimatePresence } from "framer-motion";
import {
  ClipboardList, Plus, Trash2, X, Clock, CheckCircle2,
  XCircle, Trophy, ChevronRight, RotateCcw, Search,
  BookOpen, AlertCircle, Timer,
} from "lucide-react";

/* ── Types ── */
type Quiz = {
  id: string; title: string; subject: string;
  question: string; options: string[]; correctIndex: number;
  createdBy: string; createdAt: string; timeLimit: number; // seconds
};
type AttemptResult = { quizId: string; selectedIndex: number; correct: boolean; timeTaken: number };

const SUBJECTS = ["Mathematics","Science","English","History","Physics","Chemistry","Economics","Computer Science"];

/* ── Timer hook ── */
function useCountdown(seconds: number, active: boolean, onDone: () => void) {
  const [left, setLeft] = useState(seconds);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    setLeft(seconds);
  }, [seconds]);
  useEffect(() => {
    if (!active) { if (ref.current) clearInterval(ref.current); return; }
    ref.current = setInterval(() => {
      setLeft((p) => {
        if (p <= 1) { clearInterval(ref.current!); onDone(); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [active]);
  return left;
}

/* ── Create Quiz Modal ── */
function CreateModal({ onClose, onSave }: { onClose: () => void; onSave: (q: Omit<Quiz,"id"|"createdAt">) => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: "", subject: "", question: "",
    options: ["","","",""], correctIndex: 0, timeLimit: 30,
  });
  const [err, setErr] = useState("");

  const setOpt = (i: number, v: string) => {
    const o = [...form.options]; o[i] = v; setForm({ ...form, options: o });
  };

  const handle = () => {
    if (!form.title.trim()) { setErr("Title is required."); return; }
    if (!form.question.trim()) { setErr("Question is required."); return; }
    if (form.options.some((o) => !o.trim())) { setErr("All 4 options are required."); return; }
    onSave({ ...form, createdBy: user?.name ?? user?.email ?? "Teacher" });
    onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        initial={{ scale: 0.95, y: 16 }} animate={{ scale: 1, y: 0 }}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/5 sticky top-0 bg-white z-10">
          <div><h3 className="font-bold text-gray-900">Create Quiz</h3>
            <p className="text-xs text-gray-400 mt-0.5">Students answer in real-time</p></div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16}/></button>
        </div>
        <div className="px-6 py-5 space-y-4">
          {err && <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{err}</p>}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Title *</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Algebra MCQ"
                className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"/>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Subject</label>
              <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 bg-white">
                <option value="">Select subject</option>
                {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Question *</label>
            <textarea value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })}
              placeholder="What is the quadratic formula?" rows={3}
              className="w-full border border-black/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 resize-none"/>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Options *</label>
            <div className="space-y-2">
              {form.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <button onClick={() => setForm({ ...form, correctIndex: i })}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
                      form.correctIndex === i ? "border-green-500 bg-green-500" : "border-gray-300 hover:border-green-300"}`}>
                    {form.correctIndex === i && <div className="w-2 h-2 rounded-full bg-white"/>}
                  </button>
                  <input value={opt} onChange={(e) => setOpt(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className={`flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 transition ${
                      form.correctIndex === i ? "border-green-300 focus:ring-green-200 bg-green-50" : "border-black/10 focus:ring-yellow-300"}`}/>
                  {form.correctIndex === i && <span className="text-xs text-green-600 font-medium shrink-0">Correct</span>}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">Click the circle to mark the correct answer</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">
              Time Limit: {form.timeLimit}s
            </label>
            <input type="range" min={10} max={120} step={5} value={form.timeLimit}
              onChange={(e) => setForm({ ...form, timeLimit: Number(e.target.value) })}
              className="w-full accent-yellow-500"/>
            <div className="flex justify-between text-[10px] text-gray-400 mt-0.5"><span>10s</span><span>120s</span></div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-black/5 flex justify-end gap-3 sticky bottom-0 bg-white">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-gray-500 hover:bg-gray-100 transition">Cancel</button>
          <button onClick={handle} className="flex items-center gap-2 px-5 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition">
            <Plus size={14}/> Create Quiz
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Quiz Attempt Card ── */
function QuizAttemptCard({ quiz, onResult }: { quiz: Quiz; onResult: (r: AttemptResult) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(Date.now());
  const [timerActive, setTimerActive] = useState(true);

  const handleTimeout = () => {
    if (!submitted) {
      setSubmitted(true);
      setTimerActive(false);
      onResult({ quizId: quiz.id, selectedIndex: -1, correct: false, timeTaken: quiz.timeLimit });
    }
  };

  const timeLeft = useCountdown(quiz.timeLimit, timerActive && !submitted, handleTimeout);

  const handleSubmit = (idx: number) => {
    if (submitted) return;
    setSelected(idx);
    setSubmitted(true);
    setTimerActive(false);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    onResult({ quizId: quiz.id, selectedIndex: idx, correct: idx === quiz.correctIndex, timeTaken });
  };

  const pct = (timeLeft / quiz.timeLimit) * 100;
  const timerColor = pct > 50 ? "bg-green-500" : pct > 25 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
      {/* Timer bar */}
      {!submitted && (
        <div className="h-1.5 bg-gray-100 transition-all">
          <div className={`h-full transition-all duration-1000 ${timerColor}`} style={{ width: `${pct}%` }}/>
        </div>
      )}

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {quiz.subject && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 font-medium">{quiz.subject}</span>}
              <span className="text-[10px] text-gray-400 flex items-center gap-1"><Timer size={9}/>{quiz.timeLimit}s</span>
            </div>
            <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
            <p className="text-sm text-gray-600 mt-1">{quiz.question}</p>
          </div>
          {!submitted && (
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-mono font-bold shrink-0 ${
              pct > 50 ? "bg-green-50 text-green-700" : pct > 25 ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-600"}`}>
              <Clock size={13}/> {timeLeft}s
            </div>
          )}
        </div>

        {/* Options */}
        <div className="space-y-2">
          {quiz.options.map((opt, i) => {
            let cls = "border-black/10 hover:border-yellow-300 hover:bg-yellow-50/50 cursor-pointer";
            if (submitted) {
              if (i === quiz.correctIndex) cls = "border-green-400 bg-green-50 text-green-800";
              else if (i === selected) cls = "border-red-400 bg-red-50 text-red-800";
              else cls = "border-black/5 text-gray-400";
            } else if (selected === i) cls = "border-yellow-400 bg-yellow-50";
            return (
              <button key={i} onClick={() => !submitted && handleSubmit(i)}
                className={`w-full flex items-center gap-3 text-left px-4 py-3 rounded-xl border text-sm transition ${cls}`}>
                <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                  submitted && i === quiz.correctIndex ? "border-green-500 bg-green-500 text-white" :
                  submitted && i === selected && i !== quiz.correctIndex ? "border-red-400 bg-red-400 text-white" :
                  "border-current"}`}>
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{opt}</span>
                {submitted && i === quiz.correctIndex && <CheckCircle2 size={16} className="text-green-500 shrink-0"/>}
                {submitted && i === selected && i !== quiz.correctIndex && <XCircle size={16} className="text-red-400 shrink-0"/>}
              </button>
            );
          })}
        </div>

        {/* Result */}
        {submitted && (
          <div className={`mt-4 flex items-center gap-3 px-4 py-3 rounded-xl ${
            selected === quiz.correctIndex ? "bg-green-50 border border-green-200" :
            selected === -1 ? "bg-gray-50 border border-gray-200" : "bg-red-50 border border-red-200"}`}>
            {selected === quiz.correctIndex
              ? <><CheckCircle2 size={16} className="text-green-500 shrink-0"/><p className="text-sm text-green-700 font-medium">Correct! Well done.</p></>
              : selected === -1
              ? <><AlertCircle size={16} className="text-gray-400 shrink-0"/><p className="text-sm text-gray-500">Time's up! The correct answer was <strong>{quiz.options[quiz.correctIndex]}</strong>.</p></>
              : <><XCircle size={16} className="text-red-400 shrink-0"/><p className="text-sm text-red-600">Incorrect. The correct answer was <strong className="text-red-700">{quiz.options[quiz.correctIndex]}</strong>.</p></>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

export default function QuizzesPage() {
  const { user } = useAuth();
  const [quizzes, setQuizzes]   = useState<Quiz[]>([]);
  const [results, setResults]   = useState<AttemptResult[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch]     = useState("");
  const [subjectFilter, setSubjectFilter] = useState("ALL");
  const [toast, setToast]       = useState<string | null>(null);

  const canManage = user?.role === "ADMIN" || user?.role === "TEACHER";
  const canDelete = user?.role === "ADMIN";

  useEffect(() => {
    const q = localStorage.getItem("quizzes"); if (q) setQuizzes(JSON.parse(q));
    const r = localStorage.getItem("quizResults"); if (r) setResults(JSON.parse(r));
  }, []);

  const save = (q: Quiz[]) => { localStorage.setItem("quizzes", JSON.stringify(q)); setQuizzes(q); };
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleCreate = (q: Omit<Quiz,"id"|"createdAt">) => {
    const newQ: Quiz = { ...q, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    save([newQ, ...quizzes]);
    pushNotification("New quiz available", `"${q.title}" has been published.`, "info");
    addAuditLog({ action: "Assignment Saved", performedBy: user?.email ?? "unknown", targetUser: q.title, details: q.subject });
    showToast("Quiz published!");
  };

  const handleDelete = (id: string) => {
    const q = quizzes.find((x) => x.id === id);
    save(quizzes.filter((x) => x.id !== id));
    if (q) { addAuditLog({ action: "Lecture Deleted", performedBy: user?.email ?? "unknown", targetUser: q.title }); showToast(`"${q.title}" deleted`); }
  };

  const handleResult = (r: AttemptResult) => {
    const updated = [...results.filter((x) => x.quizId !== r.quizId), r];
    localStorage.setItem("quizResults", JSON.stringify(updated));
    setResults(updated);
  };

  const getResult = (id: string) => results.find((r) => r.quizId === id);

  const allSubjects = useMemo(() => ["ALL", ...Array.from(new Set(quizzes.map((q) => q.subject).filter(Boolean) as string[]))], [quizzes]);
  const filtered = useMemo(() => quizzes.filter((q) => {
    const ms = subjectFilter === "ALL" || q.subject === subjectFilter;
    const mq = !search || q.title.toLowerCase().includes(search.toLowerCase()) || q.question.toLowerCase().includes(search.toLowerCase());
    return ms && mq;
  }), [quizzes, search, subjectFilter]);

  const score = results.filter((r) => r.correct).length;
  const attempted = results.filter((r) => getResult(r.quizId) !== undefined).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <ClipboardList size={20} className="text-yellow-500"/> Quizzes
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">{quizzes.length} quiz{quizzes.length !== 1 ? "zes" : ""} available</p>
          </div>
          {canManage && (
            <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition shadow-sm">
              <Plus size={15}/> Create Quiz
            </button>
          )}
        </div>

        {/* Stats */}
        {user?.role === "STUDENT" && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label:"Available",  value:quizzes.length,  color:"bg-yellow-50 border-yellow-200 text-yellow-700", icon:ClipboardList },
              { label:"Attempted",  value:results.length,  color:"bg-blue-50 border-blue-200 text-blue-700",       icon:CheckCircle2 },
              { label:"Correct",    value:score,           color:"bg-green-50 border-green-200 text-green-700",    icon:Trophy },
            ].map((s) => (
              <div key={s.label} className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${s.color}`}>
                <s.icon size={16} className="shrink-0"/>
                <div><p className="text-lg font-bold leading-none">{s.value}</p><p className="text-xs mt-0.5 opacity-70">{s.label}</p></div>
              </div>
            ))}
          </div>
        )}

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search quizzes…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {allSubjects.map((s) => (
              <button key={s} onClick={() => setSubjectFilter(s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${subjectFilter===s ? "bg-yellow-500 text-white" : "bg-white border border-black/10 text-gray-500 hover:bg-gray-50"}`}>
                {s === "ALL" ? "All Subjects" : s}
              </button>
            ))}
          </div>
        </div>

        {/* Quiz list */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center bg-white rounded-2xl border border-black/5 shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-yellow-50 flex items-center justify-center mb-4"><ClipboardList size={28} className="text-yellow-300"/></div>
            <p className="text-gray-500 font-medium">No quizzes found</p>
            <p className="text-sm text-gray-400 mt-1">{canManage ? "Create your first quiz above" : "No quizzes available yet"}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((quiz) => {
              const result = getResult(quiz.id);
              return (
                <div key={quiz.id}>
                  {/* Teacher/Admin: card view */}
                  {canManage ? (
                    <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {quiz.subject && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 font-medium">{quiz.subject}</span>}
                            <span className="text-[10px] text-gray-400 flex items-center gap-1"><Timer size={9}/>{quiz.timeLimit}s</span>
                          </div>
                          <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{quiz.question}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <p className="text-xs text-gray-400">{quiz.options.length} options · Correct: <span className="font-medium text-green-600">{quiz.options[quiz.correctIndex]}</span></p>
                          </div>
                        </div>
                        {canDelete && (
                          <button onClick={() => handleDelete(quiz.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition"><Trash2 size={14}/></button>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Student: attempt card */
                    result ? (
                      /* Already attempted — show result summary */
                      <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
                        <div className="flex items-center justify-between flex-wrap gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              {quiz.subject && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 font-medium">{quiz.subject}</span>}
                            </div>
                            <h3 className="font-semibold text-gray-900">{quiz.title}</h3>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-1">{quiz.question}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            {result.correct
                              ? <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 text-green-700 text-sm font-semibold"><CheckCircle2 size={14}/> Correct</span>
                              : <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-sm font-semibold"><XCircle size={14}/> Incorrect</span>}
                            <span className="text-xs text-gray-400 flex items-center gap-1"><Clock size={11}/>{result.timeTaken}s</span>
                            <button onClick={() => handleResult({ quizId: quiz.id, selectedIndex: -2, correct: false, timeTaken: 0 })}
                              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition" title="Retry">
                              <RotateCcw size={14}/>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <QuizAttemptCard quiz={quiz} onResult={handleResult}/>
                    )
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreate && <CreateModal onClose={() => setShowCreate(false)} onSave={handleCreate}/>}
      </AnimatePresence>

      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl">{toast}</div>}
    </DashboardLayout>
  );
}