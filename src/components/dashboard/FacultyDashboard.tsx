"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Card from "@/components/ui/Card";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import {
  BookOpen,
  Users,
  ClipboardList,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  ArrowRight,
  MessageSquare,
  Star,
  BarChart2,
} from "lucide-react";

/* ── Mock data ── */

const submissionData = [
  { week: "W1", submitted: 18, pending: 6, graded: 12 },
  { week: "W2", submitted: 22, pending: 4, graded: 18 },
  { week: "W3", submitted: 20, pending: 8, graded: 14 },
  { week: "W4", submitted: 25, pending: 3, graded: 22 },
  { week: "W5", submitted: 28, pending: 5, graded: 23 },
];

const engagementData = [
  { day: "Mon", views: 42 },
  { day: "Tue", views: 68 },
  { day: "Wed", views: 55 },
  { day: "Thu", views: 80 },
  { day: "Fri", views: 72 },
  { day: "Sat", views: 30 },
  { day: "Sun", views: 18 },
];

const classScores = [
  { name: "Class 9 - Maths",   avg: 74, fill: "#facc15" },
  { name: "Class 10 - Sci.",   avg: 81, fill: "#4ade80" },
  { name: "Class 11 - Phys.",  avg: 68, fill: "#60a5fa" },
  { name: "Class 12 - Chem.",  avg: 77, fill: "#f472b6" },
];

const recentSubmissions = [
  { name: "Priya Sharma",   assignment: "Algebra Quiz",     score: 88,  time: "10 min ago",  status: "graded" },
  { name: "Arjun Mehta",    assignment: "Lab Report",       score: null, time: "25 min ago", status: "pending" },
  { name: "Sneha Patel",    assignment: "Essay - History",  score: 72,  time: "1 hr ago",    status: "graded" },
  { name: "Rohan Das",      assignment: "Algebra Quiz",     score: null, time: "2 hr ago",   status: "pending" },
  { name: "Kavya Nair",     assignment: "Lab Report",       score: 91,  time: "3 hr ago",    status: "graded" },
];

const pendingTasks = [
  { task: "Grade 8 submissions for Algebra Quiz", due: "Today",    urgent: true },
  { task: "Upload Week 5 lecture notes",          due: "Tomorrow", urgent: false },
  { task: "Review Lab Report — Class 10",         due: "24 Oct",   urgent: false },
  { task: "Set MCQ for Economics — Class 11",     due: "26 Oct",   urgent: false },
];

/* ── Custom Tooltip ── */
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-black/10 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold mb-1 text-gray-700">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color ?? p.fill }}>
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
  color,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<any>;
  color: string;
}) {
  return (
    <Card hover={false}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </Card>
  );
}

/* ── Course card ── */
function CourseCard({
  level,
  subject,
  onClick,
}: {
  level: string;
  subject: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-3 rounded-xl hover:bg-yellow-50 cursor-pointer transition text-left group w-full"
    >
      <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center shrink-0">
        <BookOpen size={16} className="text-yellow-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 capitalize truncate">
          {subject.replaceAll("-", " ")}
        </p>
        <p className="text-xs text-gray-400 capitalize">{level.replaceAll("-", " ")}</p>
      </div>
      <ArrowRight size={14} className="text-gray-300 group-hover:text-yellow-500 transition shrink-0" />
    </button>
  );
}

/* ══════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════ */

export default function FacultyDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user || user.role !== "TEACHER") return null;

  const courses = user.assignedCourses || [];

  /* Live submission counts from localStorage (rough) */
  const [submissionCount, setSubmissionCount] = useState(28);
  const [pendingCount, setPendingCount] = useState(5);

  useEffect(() => {
    // In a real app this would come from an API
    setSubmissionCount(28);
    setPendingCount(5);
  }, []);

  return (
    <>
      {/* ── WELCOME BANNER ── */}
      <div className="col-span-12">
        <Card hover={false} className="bg-gradient-to-r from-green-400 to-emerald-500 border-0 text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-xl font-bold">
                Good day, {user?.name?.split(" ")[0] ?? "Teacher"} 👩‍🏫
              </h2>
              <p className="text-green-100 text-sm mt-1">
                You have{" "}
                <span className="font-bold text-white">{pendingCount} submissions</span>{" "}
                waiting to be graded.
              </p>
            </div>
            <button
              onClick={() => router.push("/dashboard/faculty/assignments")}
              className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-sm font-medium transition"
            >
              Grade now →
            </button>
          </div>
        </Card>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Assigned Courses"
          value={String(courses.length || 4)}
          sub="Active this term"
          icon={BookOpen}
          color="bg-green-400"
        />
        <StatCard
          label="Total Students"
          value="124"
          sub="Across all classes"
          icon={Users}
          color="bg-yellow-400"
        />
        <StatCard
          label="Submissions"
          value={String(submissionCount)}
          sub={`${pendingCount} pending grade`}
          icon={ClipboardList}
          color="bg-blue-400"
        />
        <StatCard
          label="Avg. Class Score"
          value="75%"
          sub="+3% from last week"
          icon={TrendingUp}
          color="bg-purple-400"
        />
      </div>

      {/* ── SUBMISSION TRACKER ── */}
      <div className="col-span-12 lg:col-span-7">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Submission Tracker</h3>
              <p className="text-xs text-gray-400">Weekly submitted vs graded</p>
            </div>
            <BarChart2 size={15} className="text-green-500" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={submissionData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="submitted" name="Submitted" fill="#facc15" radius={[4, 4, 0, 0]} />
              <Bar dataKey="graded"    name="Graded"    fill="#4ade80" radius={[4, 4, 0, 0]} />
              <Bar dataKey="pending"   name="Pending"   fill="#f87171" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── STUDENT ENGAGEMENT ── */}
      <div className="col-span-12 lg:col-span-5">
        <Card hover={false} className="h-full">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Student Engagement</h3>
              <p className="text-xs text-gray-400">Daily lecture views this week</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="views"
                name="Views"
                stroke="#4ade80"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#4ade80", strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── CLASS AVG SCORES ── */}
      <div className="col-span-12 lg:col-span-5">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Class Avg. Scores</h3>
              <p className="text-xs text-gray-400">Last assessment round</p>
            </div>
            <Star size={14} className="text-yellow-400" />
          </div>
          <div className="space-y-3">
            {classScores.map((c) => (
              <div key={c.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600">{c.name}</span>
                  <span className="font-semibold text-gray-800">{c.avg}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: `${c.avg}%`, background: c.fill }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── RECENT SUBMISSIONS ── */}
      <div className="col-span-12 lg:col-span-7">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Recent Submissions</h3>
              <p className="text-xs text-gray-400">Latest student work</p>
            </div>
            <button
              onClick={() => router.push("/dashboard/faculty/assignments")}
              className="text-xs text-green-600 hover:underline"
            >
              Grade all →
            </button>
          </div>
          <div className="space-y-3">
            {recentSubmissions.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600 shrink-0">
                  {s.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{s.name}</p>
                  <p className="text-xs text-gray-400">{s.assignment} · {s.time}</p>
                </div>
                {s.status === "graded" ? (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-600 font-medium shrink-0">
                    {s.score}/100
                  </span>
                ) : (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-600 font-medium shrink-0">
                    Pending
                  </span>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── TO-DO + ASSIGNED COURSES ── */}
      <div className="col-span-12 lg:col-span-5">
        <Card hover={false}>
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Pending Tasks</h3>
          <div className="space-y-2.5">
            {pendingTasks.map((t, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${t.urgent ? "bg-red-50" : "bg-gray-50"}`}>
                  {t.urgent
                    ? <AlertCircle size={12} className="text-red-500" />
                    : <Clock size={12} className="text-gray-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 leading-snug">{t.task}</p>
                  <p className={`text-[10px] mt-0.5 ${t.urgent ? "text-red-400 font-semibold" : "text-gray-400"}`}>
                    Due: {t.due}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── MY COURSES GRID ── */}
      <div className="col-span-12 lg:col-span-7">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">My Assigned Courses</h3>
            <button className="flex items-center gap-1 text-xs text-green-600 hover:underline">
              <Plus size={12} /> Request course
            </button>
          </div>

          {courses.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen size={32} className="mx-auto text-gray-200 mb-2" />
              <p className="text-sm text-gray-400">No courses assigned yet.</p>
              <p className="text-xs text-gray-300 mt-1">Contact your admin to get assigned.</p>
            </div>
          ) : (
            <div className="divide-y divide-black/5">
              {courses.map((course) => (
                <CourseCard
                  key={`${course.level}-${course.subject}`}
                  level={course.level}
                  subject={course.subject}
                  onClick={() =>
                    router.push(
                      `/dashboard/faculty/course-editor/${course.level}/${course.subject}`
                    )
                  }
                />
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}