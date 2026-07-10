"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import Card from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import CreateUserModal from "@/components/admin/CreateUserModal";
import AssignModal from "@/components/admin/AssignModal";
import AlertModal from "@/components/admin/AlertModal";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { pushNotification } from "@/lib/notifications";
import { addAuditLog } from "@/lib/audit";

import {
  Search,
  Plus,
  Users,
  GraduationCap,
  UserCog,
  ShieldCheck,
  Trash2,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreVertical,
} from "lucide-react";

/* ── Types ── */
type Role = "ADMIN" | "TEACHER" | "STUDENT";
type Assignment = { classLevel: string; subject: string };
type UserRow = {
  id: string;
  name: string;
  email: string;
  role: Role;
  assignments?: Assignment[];
};

const PAGE_SIZE = 10;
const ROLE_ORDER: Role[] = ["ADMIN", "TEACHER", "STUDENT"];

const DEFAULT_USERS: UserRow[] = [
  { id: "1", name: "Admin Root",    email: "admin@test.com",   role: "ADMIN" },
  { id: "2", name: "Math Faculty",  email: "faculty@test.com", role: "TEACHER", assignments: [] },
  { id: "3", name: "Student Demo",  email: "student@test.com", role: "STUDENT" },
];

/* ── Role style config ── */
const ROLE_CONFIG: Record<Role, { label: string; bg: string; text: string; icon: React.ComponentType<any> }> = {
  ADMIN:   { label: "Admin",   bg: "bg-red-100",    text: "text-red-700",   icon: ShieldCheck },
  TEACHER: { label: "Teacher", bg: "bg-blue-100",   text: "text-blue-700",  icon: UserCog },
  STUDENT: { label: "Student", bg: "bg-green-100",  text: "text-green-700", icon: GraduationCap },
};

/* ── Avatar initials ── */
function Avatar({ name, role }: { name: string; role: Role }) {
  const colors: Record<Role, string> = {
    ADMIN:   "bg-red-100 text-red-600",
    TEACHER: "bg-blue-100 text-blue-600",
    STUDENT: "bg-green-100 text-green-600",
  };
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colors[role]}`}>
      {name?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
}

/* ── Role badge ── */
function RoleBadge({ role }: { role: Role }) {
  const cfg = ROLE_CONFIG[role];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${cfg.bg} ${cfg.text}`}>
      <Icon size={10} />
      {cfg.label}
    </span>
  );
}

/* ── Stat card ── */
function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number;
  icon: React.ComponentType<any>; color: string;
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${color}`}>
      <Icon size={16} className="shrink-0" />
      <div>
        <p className="text-lg font-bold leading-none">{value}</p>
        <p className="text-xs mt-0.5 opacity-70">{label}</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN PAGE
══════════════════════════════════ */

export default function UsersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  /* Role scope from URL */
  const roleScope: "ALL" | Role =
    pathname.includes("/students") ? "STUDENT"
    : pathname.includes("/teachers") ? "TEACHER"
    : "ALL";

  /* State */
  const [users, setUsers]           = useState<UserRow[]>([]);
  const [page, setPage]             = useState(1);
  const [search, setSearch]         = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [toast, setToast]           = useState<string | null>(null);
  const [openMenu, setOpenMenu]     = useState<string | null>(null);

  /* Modals */
  const [createOpen, setCreateOpen]   = useState(false);
  const [assignUser, setAssignUser]   = useState<UserRow | null>(null);
  const [alertUser, setAlertUser]     = useState<UserRow | null>(null);
  const [deleteUser, setDeleteUser]   = useState<UserRow | null>(null);
  const [createdUser, setCreatedUser] = useState<UserRow | null>(null);

  /* Guard */
  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) router.replace("/dashboard");
  }, [user, loading, router]);

  /* Load */
  useEffect(() => {
    const stored = localStorage.getItem("admin_users");
    if (stored) setUsers(JSON.parse(stored));
    else {
      localStorage.setItem("admin_users", JSON.stringify(DEFAULT_USERS));
      setUsers(DEFAULT_USERS);
    }
  }, []);

  /* Reset page on filter */
  useEffect(() => { setPage(1); }, [search, roleScope, roleFilter]);

  /* Persist */
  const persist = (list: UserRow[]) => {
    setUsers(list);
    localStorage.setItem("admin_users", JSON.stringify(list));
  };

  /* Toast helper */
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  /* Derived stats */
  const stats = useMemo(() => ({
    total:    users.length,
    students: users.filter((u) => u.role === "STUDENT").length,
    teachers: users.filter((u) => u.role === "TEACHER").length,
    admins:   users.filter((u) => u.role === "ADMIN").length,
  }), [users]);

  /* Filter + search */
  const filtered = useMemo(() => {
    const scope = roleScope !== "ALL" ? roleScope : roleFilter;
    return users.filter((u) => {
      if (scope !== "ALL" && u.role !== scope) return false;
      const q = search.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    });
  }, [users, search, roleScope, roleFilter]);

  /* Sort */
  const sorted = useMemo(() =>
    [...filtered].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role)),
    [filtered]
  );

  /* Pagination */
  const totalPages    = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated     = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* Role change */
  const changeRole = (id: string, role: Role) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    persist(users.map((u) => u.id === id ? { ...u, role } : u));
    addAuditLog({
      action: "Role Changed",
      performedBy: user?.email ?? "admin",
      targetUser: target.email,
      details: `Role changed to ${role}`,
    });
    showToast(`${target.name}'s role updated to ${role}`);
  };

  /* Delete */
  const confirmDelete = () => {
    if (!deleteUser) return;
    persist(users.filter((u) => u.id !== deleteUser.id));
    addAuditLog({
      action: "User Deleted",
      performedBy: user?.email ?? "admin",
      targetUser: deleteUser.email,
    });
    pushNotification("User Deleted", `${deleteUser.name} has been removed.`, "warning");
    showToast(`${deleteUser.name} deleted`);
    setDeleteUser(null);
  };

  /* CSV Export */
  const exportCSV = () => {
    const header = "Name,Email,Role,Assignments";
    const rows = users.map((u) =>
      `${u.name},${u.email},${u.role},${u.assignments?.length ?? 0}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "users.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !user || user.role !== "ADMIN") return null;

  const pageTitle =
    roleScope === "STUDENT" ? "Students"
    : roleScope === "TEACHER" ? "Teachers"
    : "All Users";

  return (
    <section className="max-w-7xl mx-auto space-y-5">

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users size={20} className="text-yellow-500" />
            {pageTitle}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Manage users, roles and assignments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-black/10 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium transition shadow-sm"
          >
            <Plus size={15} /> Create User
          </button>
        </div>
      </div>

      {/* ── STATS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Users"  value={stats.total}    icon={Users}         color="bg-gray-50 border-gray-200 text-gray-700" />
        <StatCard label="Students"     value={stats.students} icon={GraduationCap} color="bg-green-50 border-green-200 text-green-700" />
        <StatCard label="Teachers"     value={stats.teachers} icon={UserCog}       color="bg-blue-50 border-blue-200 text-blue-700" />
        <StatCard label="Admins"       value={stats.admins}   icon={ShieldCheck}   color="bg-red-50 border-red-200 text-red-700" />
      </div>

      {/* ── TABLE CARD ── */}
      <Card hover={false}>

        {/* Search + filter row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email…"
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-black/10 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-300 bg-white"
            />
          </div>

          {/* Role filter — only show on /users (ALL scope) */}
          {roleScope === "ALL" && (
            <div className="flex gap-1.5 flex-wrap">
              {(["ALL", "ADMIN", "TEACHER", "STUDENT"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                    roleFilter === r
                      ? "bg-yellow-500 text-white shadow-sm"
                      : "bg-black/5 hover:bg-black/10 text-gray-600"
                  }`}
                >
                  {r === "ALL" ? "All Roles" : ROLE_CONFIG[r].label + "s"}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Result count */}
        <p className="text-xs text-gray-400 mb-3">
          Showing {paginated.length} of {sorted.length} user{sorted.length !== 1 ? "s" : ""}
        </p>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/5 text-left">
                <th className="pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">User</th>
                <th className="pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Email</th>
                <th className="pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Role</th>
                <th className="pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Assignments</th>
                <th className="pb-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-black/5">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-sm text-gray-400">
                    No users found
                  </td>
                </tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u.id} className="hover:bg-yellow-50/40 transition group">

                    {/* Name + avatar */}
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} role={u.role} />
                        <div>
                          <p className="font-semibold text-gray-800">{u.name}</p>
                          {u.role === "TEACHER" && u.assignments?.length ? (
                            <p className="text-[10px] text-gray-400">
                              {u.assignments.length} course{u.assignments.length > 1 ? "s" : ""} assigned
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3 pr-4 text-gray-500">{u.email}</td>

                    {/* Role select */}
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <RoleBadge role={u.role} />
                        {u.email !== user.email && (
                          <select
                            value={u.role}
                            onChange={(e) => changeRole(u.id, e.target.value as Role)}
                            className="text-xs border border-black/10 rounded-lg px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-yellow-300 opacity-0 group-hover:opacity-100 transition"
                          >
                            <option value="STUDENT">Student</option>
                            <option value="TEACHER">Teacher</option>
                            <option value="ADMIN">Admin</option>
                          </select>
                        )}
                      </div>
                    </td>

                    {/* Assignments */}
                    <td className="py-3 pr-4">
                      {u.role === "TEACHER" ? (
                        <button
                          onClick={() => setAssignUser(u)}
                          className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                        >
                          <BookOpen size={12} />
                          {u.assignments?.length
                            ? `${u.assignments.length} assigned`
                            : "Assign courses"}
                        </button>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setAlertUser(u)}
                          title="Send alert"
                          className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-500 transition"
                        >
                          <Bell size={14} />
                        </button>

                        {u.email !== user.email && (
                          <button
                            onClick={() => setDeleteUser(u)}
                            title="Delete user"
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-5 pt-4 border-t border-black/5">
            <p className="text-xs text-gray-400">
              Page {page} of {totalPages}
            </p>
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
                    <span key={`ellipsis-${i}`} className="px-1 text-gray-400 text-sm">…</span>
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

      {/* ── MODALS ── */}
      {createOpen && (
        <CreateUserModal
          onClose={() => setCreateOpen(false)}
          onCreate={(newUser) => {
            persist([...users, newUser]);
            setCreatedUser(newUser);
            addAuditLog({
              action: "User Created",
              performedBy: user?.email ?? "admin",
              targetUser: newUser.email,
              details: `Role: ${newUser.role}`,
            });
            pushNotification("New User Created", `${newUser.name} joined as ${newUser.role}.`, "success");
          }}
        />
      )}

      {createdUser && (
        <ConfirmModal
          title="✅ User Created"
          description={`${createdUser.name} (${createdUser.email}) has been added as ${createdUser.role}.`}
          confirmText="Done"
          onConfirm={() => {
            setCreatedUser(null);
            showToast(`${createdUser.name} created!`);
          }}
          onCancel={() => setCreatedUser(null)}
        />
      )}

      {assignUser && (
        <AssignModal
          teacher={assignUser}
          onClose={() => setAssignUser(null)}
          onSave={(updated) => {
            persist(users.map((u) => u.id === updated.id ? updated : u));
            showToast("Assignments saved");
          }}
        />
      )}

      {alertUser && (
        <AlertModal
          user={alertUser}
          onClose={() => setAlertUser(null)}
        />
      )}

      {deleteUser && (
        <ConfirmModal
          title="Delete User"
          description={`Are you sure you want to permanently delete ${deleteUser.name}? This cannot be undone.`}
          confirmText="Delete"
          danger
          onCancel={() => setDeleteUser(null)}
          onConfirm={confirmDelete}
        />
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl whitespace-nowrap">
          {toast}
        </div>
      )}
    </section>
  );
}