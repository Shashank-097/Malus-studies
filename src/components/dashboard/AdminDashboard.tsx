"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Users,
  GraduationCap,
  UserCog,
  ShieldCheck,
  TrendingUp,
  BookOpen,
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

/* ── Mock data ── */

const userGrowthData = [
  { month: "Jan", students: 820, teachers: 62, admins: 8 },
  { month: "Feb", students: 940, teachers: 68, admins: 9 },
  { month: "Mar", students: 1020, teachers: 72, admins: 10 },
  { month: "Apr", students: 1100, teachers: 78, admins: 11 },
  { month: "May", students: 1180, teachers: 82, admins: 12 },
  { month: "Jun", students: 1284, teachers: 86, admins: 12 },
];

const contentActivityData = [
  { week: "W1", lectures: 24, quizzes: 8, materials: 14 },
  { week: "W2", lectures: 31, quizzes: 12, materials: 18 },
  { week: "W3", lectures: 28, quizzes: 10, materials: 22 },
  { week: "W4", lectures: 42, quizzes: 17, materials: 30 },
  { week: "W5", lectures: 38, quizzes: 15, materials: 26 },
  { week: "W6", lectures: 50, quizzes: 20, materials: 35 },
];

const userDistribution = [
  { name: "Students", value: 1284, color: "#facc15" },
  { name: "Teachers", value: 86, color: "#4ade80" },
  { name: "Admins", value: 12, color: "#60a5fa" },
];

const recentActivity = [
  { action: "New student registered", user: "Priya Sharma", time: "2 min ago", type: "success" },
  { action: "Course published", user: "Mr. Rajan (Teacher)", time: "15 min ago", type: "info" },
  { action: "Failed login attempt", user: "unknown@mail.com", time: "32 min ago", type: "error" },
  { action: "Role changed to Teacher", user: "Arjun Mehta", time: "1 hr ago", type: "warning" },
  { action: "New admin created", user: "Root Admin", time: "3 hr ago", type: "info" },
];

const healthItems = [
  { label: "Uptime", value: "99.98%", ok: true },
  { label: "API Response", value: "142ms", ok: true },
  { label: "Database", value: "Healthy", ok: true },
  { label: "Storage", value: "68% used", ok: true },
  { label: "Last Backup", value: "2 hrs ago", ok: true },
];

/* ── Custom tooltip ── */
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-black/10 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold mb-1 text-gray-700">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

/* ── Stat card ── */
function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<any>;
  trend?: "up" | "down";
  color: string;
}) {
  return (
    <Card hover={false}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
          <div className="flex items-center gap-1 mt-1">
            {trend === "up" && <ArrowUpRight size={13} className="text-green-500" />}
            {trend === "down" && <ArrowDownRight size={13} className="text-red-500" />}
            <p className="text-xs text-gray-400">{sub}</p>
          </div>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </Card>
  );
}

/* ── Activity feed item ── */
const FEED_ICONS: Record<string, { icon: React.ComponentType<any>; cls: string }> = {
  success: { icon: CheckCircle2, cls: "text-green-500 bg-green-50" },
  info:    { icon: Activity,     cls: "text-blue-500 bg-blue-50" },
  error:   { icon: AlertCircle,  cls: "text-red-500 bg-red-50" },
  warning: { icon: Clock,        cls: "text-yellow-500 bg-yellow-50" },
};

function FeedItem({ action, user, time, type }: (typeof recentActivity)[0]) {
  const { icon: Icon, cls } = FEED_ICONS[type] ?? FEED_ICONS.info;
  return (
    <div className="flex items-start gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${cls}`}>
        <Icon size={14} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{action}</p>
        <p className="text-xs text-gray-400">
          {user} · {time}
        </p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════ */

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Live user counts from localStorage
  const [counts, setCounts] = useState({ students: 1284, teachers: 86, admins: 12 });

  useEffect(() => {
    if (!loading && (!user || user.role !== "ADMIN")) {
      router.replace("/dashboard");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const raw = localStorage.getItem("admin_users");
    if (!raw) return;
    const list = JSON.parse(raw);
    setCounts({
      students: list.filter((u: any) => u.role === "STUDENT").length,
      teachers: list.filter((u: any) => u.role === "TEACHER").length,
      admins:   list.filter((u: any) => u.role === "ADMIN").length,
    });
  }, []);

  if (loading || !user || user.role !== "ADMIN") return null;

  /* Merge live counts into pie data */
  const livePie = [
    { name: "Students", value: counts.students, color: "#facc15" },
    { name: "Teachers", value: counts.teachers, color: "#4ade80" },
    { name: "Admins",   value: counts.admins,   color: "#60a5fa" },
  ];

  return (
    <>
      {/* ── STAT CARDS ── */}
      <div className="col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Students"
          value={counts.students.toLocaleString()}
          sub="+12% this month"
          icon={GraduationCap}
          trend="up"
          color="bg-yellow-400"
        />
        <StatCard
          label="Total Teachers"
          value={counts.teachers.toLocaleString()}
          sub="+4 this month"
          icon={UserCog}
          trend="up"
          color="bg-green-400"
        />
        <StatCard
          label="Admins"
          value={counts.admins.toLocaleString()}
          sub="No change"
          icon={ShieldCheck}
          color="bg-blue-400"
        />
        <StatCard
          label="Active Courses"
          value="38"
          sub="+6 this week"
          icon={BookOpen}
          trend="up"
          color="bg-purple-400"
        />
      </div>

      {/* ── USER GROWTH CHART ── */}
      <div className="col-span-12 lg:col-span-8">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">User Growth</h3>
              <p className="text-xs text-gray-400">Past 6 months</p>
            </div>
            <TrendingUp size={16} className="text-yellow-500" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={userGrowthData}>
              <defs>
                <linearGradient id="gStudents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#facc15" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#facc15" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gTeachers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4ade80" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="students" name="Students" stroke="#facc15" strokeWidth={2.5} fill="url(#gStudents)" dot={false} />
              <Area type="monotone" dataKey="teachers" name="Teachers" stroke="#4ade80" strokeWidth={2.5} fill="url(#gTeachers)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── USER DISTRIBUTION PIE ── */}
      <div className="col-span-12 lg:col-span-4">
        <Card hover={false} className="h-full">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-800">User Distribution</h3>
            <p className="text-xs text-gray-400">Live from system</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={livePie}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {livePie.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value} users`, name]}
                contentStyle={{ fontSize: 11, borderRadius: 10 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {livePie.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                  <span className="text-gray-500">{item.name}</span>
                </span>
                <span className="font-semibold text-gray-700">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── CONTENT ACTIVITY BAR CHART ── */}
      <div className="col-span-12 lg:col-span-8">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Content Activity</h3>
              <p className="text-xs text-gray-400">Lectures · Quizzes · Materials (last 6 weeks)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={contentActivityData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="lectures"  name="Lectures"  fill="#facc15" radius={[4, 4, 0, 0]} />
              <Bar dataKey="quizzes"   name="Quizzes"   fill="#4ade80" radius={[4, 4, 0, 0]} />
              <Bar dataKey="materials" name="Materials" fill="#818cf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── SYSTEM HEALTH ── */}
      <div className="col-span-12 lg:col-span-4">
        <Card hover={false} className="h-full">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">System Health</h3>
          <div className="space-y-3">
            {healthItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{item.label}</span>
                <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
                  <span className={`w-1.5 h-1.5 rounded-full ${item.ok ? "bg-green-400" : "bg-red-400"}`} />
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="mt-5 pt-4 border-t border-black/5 space-y-2">
            <p className="text-xs font-semibold text-gray-500 mb-2">Quick Actions</p>
            <button
              onClick={() => router.push("/dashboard/users")}
              className="w-full py-2 rounded-xl text-xs bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-medium transition"
            >
              Manage Users
            </button>
            <button
              onClick={() => router.push("/dashboard/audit")}
              className="w-full py-2 rounded-xl text-xs bg-black/5 hover:bg-black/10 text-gray-600 font-medium transition"
            >
              View Audit Logs
            </button>
            <button
              onClick={() => router.push("/dashboard/analytics")}
              className="w-full py-2 rounded-xl text-xs bg-black/5 hover:bg-black/10 text-gray-600 font-medium transition"
            >
              Full Analytics
            </button>
          </div>
        </Card>
      </div>

      {/* ── RECENT ACTIVITY FEED ── */}
      <div className="col-span-12">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Recent Activity</h3>
              <p className="text-xs text-gray-400">Latest platform events</p>
            </div>
            <button
              onClick={() => router.push("/dashboard/audit")}
              className="text-xs text-yellow-600 hover:underline"
            >
              View all logs →
            </button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((item, i) => (
              <FeedItem key={i} {...item} />
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}