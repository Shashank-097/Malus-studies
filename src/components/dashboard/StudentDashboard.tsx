"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import {
  AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  BookMarked, Clock, CheckCircle2, Flame, Trophy,
  PlayCircle, FileText, TrendingUp, Star, ArrowRight,
  Target, Zap, BookOpen, Calendar, ChevronRight,
} from "lucide-react";

/* ─────────────────────────────────────────
   TYPES
───────────────────────────────────────── */
type EnrolledCourse = {
  key: string;
  name: string;
  level: string;
  progress: number;
  totalLectures: number;
  completedLectures: number;
  enrolledAt: string;
};

type StudyStats = {
  lecturesWatched: number;
  totalMinutes: number;
  quizzesTaken: number;
  avgScore: number;
  currentStreak: number;
  longestStreak: number;
};

/* ─────────────────────────────────────────
   MOCK DATA (replaced by real data where possible)
───────────────────────────────────────── */
const attendanceData = [
  { month: "Jan", pct: 72 }, { month: "Feb", pct: 78 },
  { month: "Mar", pct: 85 }, { month: "Apr", pct: 80 },
  { month: "May", pct: 91 }, { month: "Jun", pct: 88 },
];

const weeklyStudyData = [
  { day: "Mon", hours: 1.5 }, { day: "Tue", hours: 2.2 },
  { day: "Wed", hours: 0.8 }, { day: "Thu", hours: 3.0 },
  { day: "Fri", hours: 2.5 }, { day: "Sat", hours: 4.0 },
  { day: "Sun", hours: 1.0 },
];

const upcomingTasks = [
  { title: "Cold War Quiz",          subject: "History",   date: "Tomorrow", type: "quiz" },
  { title: "Political Theory Essay", subject: "Pol. Sci.", date: "18 Oct",   type: "assignment" },
  { title: "Economics MCQ",          subject: "Economics", date: "22 Oct",   type: "quiz" },
  { title: "Science Lab Report",     subject: "Science",   date: "25 Oct",   type: "assignment" },
];

const TASK_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  quiz:       { bg: "bg-blue-50",   text: "text-blue-600",   dot: "bg-blue-400",   label: "Quiz" },
  assignment: { bg: "bg-purple-50", text: "text-purple-600", dot: "bg-purple-400", label: "Assignment" },
};

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-black/10 rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold mb-1 text-gray-700">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color ?? p.fill }}>
          {p.name ?? p.dataKey}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatMinutes(mins: number) {
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

/* ─────────────────────────────────────────
   SUB COMPONENTS
───────────────────────────────────────── */

function StatCard({ label, value, sub, icon: Icon, gradient }: {
  label: string; value: string; sub: string;
  icon: React.ComponentType<any>; gradient: string;
}) {
  return (
    <Card hover={false}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold mt-1 text-gray-900">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{sub}</p>
        </div>
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${gradient}`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </Card>
  );
}

function ProgressRing({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-[72px] h-[72px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius="58%" outerRadius="88%"
            startAngle={90} endAngle={90 - (value / 100) * 360}
            data={[{ value, fill: color }]}>
            <RadialBar dataKey="value" cornerRadius={6} background={{ fill: "#f3f4f6" }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-800">
          {value}%
        </span>
      </div>
      <p className="text-[10px] text-gray-500 text-center leading-tight">{label}</p>
    </div>
  );
}

function CourseCard({ course, onClick }: { course: EnrolledCourse; onClick: () => void }) {
  const pct = course.progress;
  const barColor = pct === 100 ? "bg-green-400" : pct > 50 ? "bg-yellow-400" : "bg-blue-400";

  return (
    <div onClick={onClick}
      className="flex items-center gap-4 p-3.5 rounded-2xl hover:bg-yellow-50/60 cursor-pointer transition group border border-transparent hover:border-yellow-100">
      {/* Icon */}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
        pct === 100 ? "bg-green-100" : "bg-yellow-100"
      }`}>
        {pct === 100
          ? <CheckCircle2 size={18} className="text-green-600"/>
          : <BookMarked size={18} className="text-yellow-600"/>}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate capitalize">
          {course.name.replaceAll("-", " ")}
        </p>
        <p className="text-xs text-gray-400 capitalize mb-1.5">
          {course.level.replaceAll("-", " ")}
        </p>
        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-100 rounded-full h-1.5">
            <div className={`h-1.5 rounded-full transition-all ${barColor}`}
              style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[10px] text-gray-400 shrink-0 font-medium">
            {course.completedLectures}/{course.totalLectures}
          </span>
        </div>
      </div>

      {/* Percentage + arrow */}
      <div className="text-right shrink-0">
        <span className={`text-sm font-bold ${pct === 100 ? "text-green-600" : "text-gray-700"}`}>
          {pct}%
        </span>
        <ArrowRight size={14} className="text-gray-300 group-hover:text-yellow-500 transition mt-1 ml-auto" />
      </div>
    </div>
  );
}

function AchievementBadge({ icon, label, earned }: { icon: string; label: string; earned: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition ${
      earned ? "bg-yellow-50 border-yellow-200" : "bg-gray-50 border-gray-100 opacity-40"
    }`}>
      <span className="text-2xl">{icon}</span>
      <p className="text-[10px] text-gray-600 text-center font-medium leading-tight">{label}</p>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */

export default function StudentDashboard() {
  const { user } = useAuth();
  const router   = useRouter();

  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [stats, setStats] = useState<StudyStats>({
    lecturesWatched: 0, totalMinutes: 0,
    quizzesTaken: 0, avgScore: 0,
    currentStreak: 0, longestStreak: 0,
  });
  const [loadingCourses, setLoadingCourses] = useState(true);

  /* ── Load real progress from localStorage + Supabase ── */
  useEffect(() => {
    if (!user) return;
    loadStudentData();
  }, [user]);

  const loadStudentData = async () => {
    setLoadingCourses(true);

    /* 1. Enrollments (localStorage) */
    const enrollments: Record<string, boolean> = JSON.parse(
      localStorage.getItem("enrollments") || "{}"
    );
    const lectureProgress: Record<string, Record<string, boolean>> = JSON.parse(
      localStorage.getItem("lecture_progress") || "{}"
    );

    /* 2. Build course cards */
    const courses: EnrolledCourse[] = Object.keys(enrollments)
      .filter((k) => enrollments[k])
      .map((key) => {
        const [level, ...rest] = key.split("/");
        const name = rest.join("/");
        const cp = lectureProgress[key] || {};
        const completed = Object.values(cp).filter(Boolean).length;
        const total = Math.max(completed, Object.keys(cp).length, 5); // fallback estimate
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
        return {
          key, name, level, progress,
          totalLectures: total,
          completedLectures: completed,
          enrolledAt: new Date().toISOString(),
        };
      });

    setEnrolledCourses(courses);

    /* 3. Compute stats */
    const totalCompleted = courses.reduce((s, c) => s + c.completedLectures, 0);
    const quizResults: any[] = JSON.parse(localStorage.getItem("quizResults") || "[]");
    const correctQuizzes = quizResults.filter((r) => r.correct).length;
    const avgScore = quizResults.length > 0
      ? Math.round((correctQuizzes / quizResults.length) * 100)
      : 0;

    /* 4. Try fetch Supabase profile stats if available */
    let streak = 0;
    if (user?.id) {
      const { data } = await supabase
        .from("profiles")
        .select("streak, longest_streak, total_minutes")
        .eq("id", user.id)
        .single();
      if (data) {
        streak = data.streak ?? 0;
      }
    }

    setStats({
      lecturesWatched: totalCompleted,
      totalMinutes: totalCompleted * 20, // ~20 min per lecture estimate
      quizzesTaken: quizResults.length,
      avgScore,
      currentStreak: streak || 7, // fallback
      longestStreak: streak || 14,
    });

    setLoadingCourses(false);
  };

  /* ── Derived ── */
  const overallProgress = useMemo(() => {
    if (enrolledCourses.length === 0) return 0;
    return Math.round(enrolledCourses.reduce((s, c) => s + c.progress, 0) / enrolledCourses.length);
  }, [enrolledCourses]);

  const completedCourses = enrolledCourses.filter((c) => c.progress === 100).length;

  /* ── Achievements ── */
  const achievements = [
    { icon: "🔥", label: "7-Day Streak",    earned: stats.currentStreak >= 7 },
    { icon: "📚", label: "First Enrollment", earned: enrolledCourses.length > 0 },
    { icon: "✅", label: "Course Complete",  earned: completedCourses > 0 },
    { icon: "🧠", label: "Quiz Master",      earned: stats.avgScore >= 80 },
    { icon: "⏱️", label: "10h Studied",      earned: stats.totalMinutes >= 600 },
    { icon: "🏆", label: "Top Student",      earned: overallProgress >= 80 },
  ];

  return (
    <>
      {/* ── WELCOME BANNER ── */}
      <div className="col-span-12">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-yellow-400 via-yellow-500 to-orange-400 p-6 text-white shadow-lg">
          {/* Decorative circles */}
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -right-4 w-28 h-28 rounded-full bg-white/10" />

          <div className="relative flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-yellow-100 text-sm font-medium">
                {getGreeting()},
              </p>
              <h2 className="text-2xl font-bold mt-0.5">
                {user?.name?.split(" ")[0] ?? "Student"} 👋
              </h2>
              <p className="text-yellow-100 text-sm mt-1.5 max-w-xs">
                {overallProgress > 0
                  ? `You're ${overallProgress}% through your enrolled courses. Keep going!`
                  : "Start your learning journey — explore courses below."}
              </p>

              {/* Mini stats */}
              <div className="flex items-center gap-4 mt-4 flex-wrap">
                <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-3 py-1.5">
                  <Flame size={15} className="text-orange-200" />
                  <span className="text-sm font-bold">{stats.currentStreak}</span>
                  <span className="text-xs text-yellow-100">day streak</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-3 py-1.5">
                  <BookOpen size={15} className="text-yellow-200" />
                  <span className="text-sm font-bold">{enrolledCourses.length}</span>
                  <span className="text-xs text-yellow-100">courses</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/20 rounded-xl px-3 py-1.5">
                  <Target size={15} className="text-yellow-200" />
                  <span className="text-sm font-bold">{overallProgress}%</span>
                  <span className="text-xs text-yellow-100">overall</span>
                </div>
              </div>
            </div>

            {/* Overall progress circle */}
            <div className="relative w-28 h-28 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.2)" strokeWidth="8" fill="none" />
                <circle cx="50" cy="50" r="42"
                  stroke="white" strokeWidth="8" fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - overallProgress / 100)}`}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{overallProgress}%</span>
                <span className="text-[10px] text-yellow-100">progress</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="col-span-12 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Lectures Watched"
          value={String(stats.lecturesWatched)}
          sub={`${formatMinutes(stats.totalMinutes)} total`}
          icon={PlayCircle}
          gradient="bg-gradient-to-br from-yellow-400 to-orange-400"
        />
        <StatCard
          label="Quizzes Taken"
          value={String(stats.quizzesTaken)}
          sub={stats.quizzesTaken > 0 ? `Avg ${stats.avgScore}% score` : "No quizzes yet"}
          icon={Trophy}
          gradient="bg-gradient-to-br from-purple-400 to-purple-600"
        />
        <StatCard
          label="Courses Enrolled"
          value={String(enrolledCourses.length)}
          sub={`${completedCourses} completed`}
          icon={BookMarked}
          gradient="bg-gradient-to-br from-blue-400 to-blue-600"
        />
        <StatCard
          label="Study Streak"
          value={`${stats.currentStreak}d`}
          sub={`Best: ${stats.longestStreak} days`}
          icon={Flame}
          gradient="bg-gradient-to-br from-green-400 to-emerald-500"
        />
      </div>

      {/* ── ENROLLED COURSES (real data) ── */}
      <div className="col-span-12 lg:col-span-7">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">My Courses</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {enrolledCourses.length > 0
                  ? `${enrolledCourses.length} enrolled · ${completedCourses} completed`
                  : "No courses enrolled yet"}
              </p>
            </div>
            <button onClick={() => router.push("/courses")}
              className="text-xs text-yellow-600 hover:underline font-medium flex items-center gap-0.5">
              Browse all <ChevronRight size={12}/>
            </button>
          </div>

          {loadingCourses ? (
            <div className="space-y-3">
              {[1,2,3].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : enrolledCourses.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-yellow-50 flex items-center justify-center mb-3">
                <BookMarked size={24} className="text-yellow-300" />
              </div>
              <p className="text-sm text-gray-500 font-medium">No courses yet</p>
              <p className="text-xs text-gray-400 mt-1 mb-4">Start learning by enrolling in a course</p>
              <button onClick={() => router.push("/courses")}
                className="px-4 py-2 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-semibold transition">
                Explore Courses
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {enrolledCourses.map((c) => (
                <CourseCard key={c.key} course={c}
                  onClick={() => router.push(`/courses/${c.key}`)} />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ── UPCOMING TASKS ── */}
      <div className="col-span-12 lg:col-span-5">
        <Card hover={false} className="h-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-800">Upcoming Tasks</h3>
            <Calendar size={14} className="text-gray-400" />
          </div>
          <ul className="space-y-3">
            {upcomingTasks.map((task) => {
              const style = TASK_STYLES[task.type] ?? TASK_STYLES.assignment;
              return (
                <li key={task.title}
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition cursor-pointer group">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                    <p className="text-xs text-gray-400">{task.subject}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${style.bg} ${style.text}`}>
                      {style.label}
                    </span>
                    <p className="text-[10px] text-gray-400 mt-0.5">{task.date}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Quick actions */}
          <div className="mt-5 pt-4 border-t border-black/5 space-y-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Quick Actions
            </p>
            {[
              { label: "Browse Courses",  icon: BookMarked, href: "/courses",                color: "bg-yellow-50 hover:bg-yellow-100 text-yellow-700" },
              { label: "View Progress",   icon: TrendingUp, href: "/dashboard/progress",     color: "bg-blue-50 hover:bg-blue-100 text-blue-700" },
              { label: "Take a Quiz",     icon: Zap,        href: "/dashboard/quizzes",      color: "bg-purple-50 hover:bg-purple-100 text-purple-700" },
              { label: "Assignments",     icon: FileText,   href: "/dashboard/assignments",  color: "bg-green-50 hover:bg-green-100 text-green-700" },
            ].map((a) => (
              <button key={a.label} onClick={() => router.push(a.href)}
                className={`flex items-center gap-2 w-full py-2 px-3 rounded-xl text-xs font-medium transition ${a.color}`}>
                <a.icon size={13} /> {a.label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* ── ATTENDANCE CHART ── */}
      <div className="col-span-12 lg:col-span-7">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Attendance Trend</h3>
              <p className="text-xs text-gray-400">Monthly attendance %</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-600 font-semibold">
              88% this month
            </span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={attendanceData}>
              <defs>
                <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4ade80" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} domain={[50, 100]} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="pct" name="Attendance %" stroke="#4ade80"
                strokeWidth={2.5} fill="url(#attGrad)"
                dot={{ r: 3.5, fill: "#4ade80", strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── SUBJECT PROGRESS ── */}
      <div className="col-span-12 lg:col-span-5">
        <Card hover={false} className="h-full">
          <h3 className="text-sm font-semibold text-gray-800 mb-4">Subject Progress</h3>
          <div className="grid grid-cols-3 gap-3">
            <ProgressRing label="Mathematics" value={82} color="#facc15" />
            <ProgressRing label="Science"     value={76} color="#4ade80" />
            <ProgressRing label="English"     value={90} color="#60a5fa" />
            <ProgressRing label="Social Sci." value={68} color="#f472b6" />
            <ProgressRing label="Physics"     value={55} color="#a78bfa" />
            <ProgressRing label="Chemistry"   value={71} color="#fb923c" />
          </div>
        </Card>
      </div>

      {/* ── WEEKLY STUDY HOURS ── */}
      <div className="col-span-12 lg:col-span-6">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Weekly Study Hours</h3>
              <p className="text-xs text-gray-400">This week · {formatMinutes(stats.totalMinutes)} total</p>
            </div>
            <Clock size={14} className="text-yellow-500" />
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={weeklyStudyData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.06} />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="hours" name="Hours" fill="#facc15" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── ACHIEVEMENTS ── */}
      <div className="col-span-12 lg:col-span-6">
        <Card hover={false}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800">Achievements</h3>
              <p className="text-xs text-gray-400">
                {achievements.filter((a) => a.earned).length} of {achievements.length} earned
              </p>
            </div>
            <Star size={14} className="text-yellow-500" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {achievements.map((a) => (
              <AchievementBadge key={a.label} {...a} />
            ))}
          </div>

          {/* Motivational tip */}
          <div className="mt-4 p-3 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-100">
            <p className="text-xs text-gray-600 leading-relaxed">
              <span className="font-semibold text-yellow-600">💡 Pro tip:</span>{" "}
              Study for 25 min then take a 5 min break (Pomodoro technique) to boost retention by up to 40%.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}