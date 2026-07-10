"use client";

import { useRef, useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import { addAuditLog } from "@/lib/audit";
import { motion } from "framer-motion";
import {
  User, Mail, Shield, LogOut, Camera, Lock,
  Check, CreditCard, CheckCircle2, Star, Zap,
  Crown, Eye, EyeOff, AlertTriangle, Pencil, X,
  Bell, Palette, Globe,
} from "lucide-react";

/* ── Plan config ── */
const PLANS = [
  {
    id: "Free",
    label: "Free",
    price: "₹0",
    period: "forever",
    icon: Star,
    color: "border-gray-200",
    active: "border-gray-400 bg-gray-50",
    badge: "bg-gray-100 text-gray-600",
    features: ["5 courses access", "Basic quizzes", "Community support"],
  },
  {
    id: "Pro",
    label: "Pro",
    price: "₹499",
    period: "/month",
    icon: Zap,
    color: "border-yellow-200",
    active: "border-yellow-500 bg-yellow-50",
    badge: "bg-yellow-100 text-yellow-700",
    features: ["All courses", "Live classes", "Download materials", "Priority support"],
    popular: true,
  },
  {
    id: "Premium",
    label: "Premium",
    price: "₹999",
    period: "/month",
    icon: Crown,
    color: "border-purple-200",
    active: "border-purple-500 bg-purple-50",
    badge: "bg-purple-100 text-purple-700",
    features: ["Everything in Pro", "1:1 mentoring", "Certificates", "Exam prep packs"],
  },
];

/* ── Role styles ── */
const ROLE_STYLES: Record<string, { bg: string; text: string }> = {
  ADMIN:   { bg: "bg-red-100",   text: "text-red-700" },
  TEACHER: { bg: "bg-blue-100",  text: "text-blue-700" },
  STUDENT: { bg: "bg-green-100", text: "text-green-700" },
};

/* ── Section wrapper ── */
function Section({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<any>; children: React.ReactNode }) {
  return (
    <div className="bg-white/80 backdrop-blur-xl border border-black/5 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-black/5">
        <Icon size={16} className="text-yellow-500"/>
        <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

export default function ProfilePage() {
  const { user, logout, updateName, updateAvatar } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [editingName, setEditingName] = useState(false);
  const [name, setName]               = useState(user?.name ?? "");
  const [plan, setPlan]               = useState("Free");
  const [toast, setToast]             = useState<string | null>(null);
  const [showOldPwd, setShowOldPwd]   = useState(false);
  const [showNewPwd, setShowNewPwd]   = useState(false);
  const [pwdForm, setPwdForm]         = useState({ old: "", newPwd: "", confirm: "" });
  const [pwdErr, setPwdErr]           = useState("");
  const [pwdOk, setPwdOk]             = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("plan");
    if (stored) setPlan(stored);
    setName(user?.name ?? "");
  }, [user]);

  if (!user) return null;

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };
  const role = ROLE_STYLES[user.role] ?? { bg: "bg-gray-100", text: "text-gray-600" };

  /* Avatar upload */
  const uploadPhoto = (file: File) => {
    if (file.size > 2 * 1024 * 1024) { showToast("Image must be under 2 MB"); return; }
    const reader = new FileReader();
    reader.onload = () => { updateAvatar(reader.result as string); showToast("Profile photo updated"); };
    reader.readAsDataURL(file);
  };

  /* Save name */
  const saveName = () => {
    if (!name.trim()) return;
    updateName(name.trim());
    addAuditLog({ action: "Login", performedBy: user.email, targetUser: user.email, details: `Name updated to ${name.trim()}` });
    setEditingName(false);
    showToast("Display name updated");
  };

  /* Plan change */
  const changePlan = (p: string) => {
    localStorage.setItem("plan", p);
    setPlan(p);
    showToast(`Switched to ${p} plan`);
  };

  /* Password change */
  const changePassword = () => {
    setPwdErr(""); setPwdOk(false);
    const users: any[] = JSON.parse(localStorage.getItem("users") || "[]");
    const u = users.find((x) => x.email === user.email);
    if (!u || u.password !== pwdForm.old) { setPwdErr("Current password is incorrect."); return; }
    if (pwdForm.newPwd.length < 6) { setPwdErr("New password must be at least 6 characters."); return; }
    if (pwdForm.newPwd !== pwdForm.confirm) { setPwdErr("Passwords do not match."); return; }
    const updated = users.map((x) => x.email === user.email ? { ...x, password: pwdForm.newPwd } : x);
    localStorage.setItem("users", JSON.stringify(updated));
    setPwdForm({ old: "", newPwd: "", confirm: "" });
    setPwdOk(true);
    addAuditLog({ action: "Login", performedBy: user.email, targetUser: user.email, details: "Password changed" });
    showToast("Password changed successfully");
  };

  const joinDate = user ? new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "";

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">

        {/* ── PROFILE HERO ── */}
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-2xl p-6 text-white shadow-md">
          <div className="flex items-center gap-5 flex-wrap">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold overflow-hidden border-2 border-white/30">
                {user.avatar
                  ? <img src={user.avatar} className="w-full h-full object-cover" alt="avatar"/>
                  : <span className="text-white">{user.name?.[0]?.toUpperCase() ?? "?"}</span>}
              </div>
              <button onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md hover:scale-110 transition">
                <Camera size={13} className="text-yellow-600"/>
              </button>
              <input ref={fileRef} type="file" hidden accept="image/*" onChange={(e) => e.target.files && uploadPhoto(e.target.files[0])}/>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && saveName()}
                      className="bg-white/20 border border-white/40 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/60 focus:outline-none focus:border-white"
                      autoFocus/>
                    <button onClick={saveName} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30"><Check size={14}/></button>
                    <button onClick={() => { setEditingName(false); setName(user.name ?? ""); }} className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30"><X size={14}/></button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold">{user.name ?? "No name set"}</h2>
                    <button onClick={() => setEditingName(true)} className="p-1 rounded-lg hover:bg-white/20 transition"><Pencil size={14}/></button>
                  </>
                )}
              </div>
              <p className="text-yellow-100 text-sm mt-1">{user.email}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${role.bg} ${role.text}`}>{user.role}</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/20 text-white font-medium">{plan} Plan</span>
                <span className="text-xs text-yellow-200">Joined {joinDate}</span>
              </div>
            </div>

            {/* Logout */}
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-sm font-medium transition shrink-0">
              <LogOut size={15}/> Sign out
            </button>
          </div>
        </div>

        {/* ── ACCOUNT INFO ── */}
        <Section title="Account Information" icon={User}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">Display Name</label>
                {editingName ? (
                  <div className="flex gap-2">
                    <input value={name} onChange={(e) => setName(e.target.value)}
                      className="flex-1 border border-black/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"/>
                    <button onClick={saveName} className="px-3 py-2 rounded-xl bg-yellow-500 text-white text-sm font-medium hover:bg-yellow-600 transition">Save</button>
                    <button onClick={() => { setEditingName(false); setName(user.name ?? ""); }} className="px-3 py-2 rounded-xl bg-gray-100 text-gray-600 text-sm hover:bg-gray-200 transition">Cancel</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 border border-black/5 rounded-xl bg-gray-50">
                    <span className="text-sm text-gray-700 flex-1">{user.name ?? "Not set"}</span>
                    <button onClick={() => setEditingName(true)} className="p-1 rounded hover:bg-gray-200 transition"><Pencil size={13} className="text-gray-400"/></button>
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">Email Address</label>
                <div className="flex items-center gap-2 px-3 py-2 border border-black/5 rounded-xl bg-gray-50">
                  <Mail size={13} className="text-gray-400 shrink-0"/>
                  <span className="text-sm text-gray-500 flex-1 truncate">{user.email}</span>
                  <span className="text-[10px] text-gray-400 shrink-0">Cannot change</span>
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">Role</label>
              <div className="flex items-center gap-2 px-3 py-2 border border-black/5 rounded-xl bg-gray-50">
                <Shield size={13} className="text-gray-400 shrink-0"/>
                <span className="text-sm text-gray-700">{user.role}</span>
                <span className="ml-auto text-[10px] text-gray-400">Assigned by admin</span>
              </div>
            </div>
          </div>
        </Section>

        {/* ── SUBSCRIPTION ── */}
        <Section title="Subscription Plan" icon={CreditCard}>
          <div className="grid sm:grid-cols-3 gap-4">
            {PLANS.map((p) => {
              const PlanIcon = p.icon;
              const isActive = plan === p.id;
              return (
                <div key={p.id} className={`relative border-2 rounded-2xl p-4 transition ${isActive ? p.active : p.color + " hover:border-gray-300"}`}>
                  {p.popular && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-[10px] px-2.5 py-0.5 rounded-full bg-yellow-500 text-white font-bold">
                      POPULAR
                    </span>
                  )}
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${p.badge}`}>
                      <PlanIcon size={14}/>
                    </div>
                    <span className="font-bold text-gray-900">{p.label}</span>
                    {isActive && <CheckCircle2 size={14} className="text-green-500 ml-auto"/>}
                  </div>
                  <div className="mb-3">
                    <span className="text-xl font-bold text-gray-900">{p.price}</span>
                    <span className="text-xs text-gray-400">{p.period}</span>
                  </div>
                  <ul className="space-y-1.5 mb-4">
                    {p.features.map((f) => (
                      <li key={f} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <CheckCircle2 size={11} className="text-green-500 mt-0.5 shrink-0"/>{f}
                      </li>
                    ))}
                  </ul>
                  {isActive ? (
                    <span className={`block w-full text-center text-xs py-2 rounded-xl font-semibold ${p.badge}`}>Active Plan</span>
                  ) : (
                    <button onClick={() => changePlan(p.id)}
                      className="w-full py-2 rounded-xl text-xs font-semibold bg-yellow-500 hover:bg-yellow-600 text-white transition">
                      {plan === "Free" ? "Upgrade" : "Switch"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Section>

        {/* ── SECURITY ── */}
        <Section title="Security" icon={Lock}>
          <div className="space-y-3 max-w-sm">
            {pwdErr && <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{pwdErr}</p>}
            {pwdOk && <p className="text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg flex items-center gap-1.5"><Check size={12}/>Password changed successfully</p>}

            {[
              { label: "Current Password", key: "old", show: showOldPwd, toggle: () => setShowOldPwd((v) => !v) },
              { label: "New Password",     key: "newPwd", show: showNewPwd, toggle: () => setShowNewPwd((v) => !v) },
              { label: "Confirm New Password", key: "confirm", show: showNewPwd, toggle: () => setShowNewPwd((v) => !v) },
            ].map(({ label, key, show, toggle }) => (
              <div key={key}>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1 block">{label}</label>
                <div className="relative">
                  <input type={show ? "text" : "password"} value={(pwdForm as any)[key]}
                    onChange={(e) => setPwdForm({ ...pwdForm, [key]: e.target.value })}
                    placeholder="••••••••"
                    className="w-full border border-black/10 rounded-xl px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300"/>
                  <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {show ? <EyeOff size={14}/> : <Eye size={14}/>}
                  </button>
                </div>
              </div>
            ))}

            <button onClick={changePassword} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition">
              <Lock size={14}/> Change Password
            </button>
          </div>
        </Section>

        {/* ── DANGER ZONE ── */}
        <Section title="Danger Zone" icon={AlertTriangle}>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium text-gray-800">Delete Account</p>
              <p className="text-xs text-gray-400 mt-0.5">Permanently delete your account and all data. This cannot be undone.</p>
              {deleteConfirm === "typed" && (
                <p className="text-xs text-red-500 mt-2">Type <strong>DELETE</strong> to confirm:</p>
              )}
              {deleteConfirm === "typed" && (
                <input onChange={(e) => { if (e.target.value === "DELETE") setDeleteConfirm("confirmed"); }}
                  placeholder="Type DELETE"
                  className="mt-1.5 border border-red-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 text-red-700"/>
              )}
            </div>
            <div className="flex flex-col gap-2 items-end">
              {deleteConfirm !== "typed" && deleteConfirm !== "confirmed" && (
                <button onClick={() => setDeleteConfirm("typed")}
                  className="px-4 py-2 rounded-xl border border-red-200 text-red-500 text-sm hover:bg-red-50 transition">
                  Delete Account
                </button>
              )}
              {deleteConfirm === "confirmed" && (
                <button onClick={logout}
                  className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium transition">
                  Confirm Delete
                </button>
              )}
            </div>
          </div>
        </Section>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl whitespace-nowrap">
          {toast}
        </div>
      )}
    </DashboardLayout>
  );
}