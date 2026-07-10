"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import {
  BookOpen,
  Users,
  ClipboardList,
  CheckCircle,
  Clock,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import AIAssistant from "./AIAssistant";

export default function ActivityPanel() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [tab, setTab] = useState<"activity" | "assistant">("activity");

  if (!user) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("activity")}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            tab === "activity"
              ? "bg-yellow-200 text-yellow-800"
              : "bg-white/60 hover:bg-yellow-50"
          }`}
        >
          Activity
        </button>

        <button
          onClick={() => setTab("assistant")}
          className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition ${
            tab === "assistant"
              ? "bg-yellow-200 text-yellow-800"
              : "bg-white/60 hover:bg-yellow-50"
          }`}
        >
          <Sparkles size={14} /> Assistant
        </button>
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === "assistant" ? (
          <AIAssistant />
        ) : (
          <ContextPanels role={user.role} pathname={pathname} />
        )}
      </div>
    </div>
  );
}

/* ---------------- Context Router ---------------- */

function ContextPanels({
  role,
  pathname,
}: {
  role: string;
  pathname: string;
}) {
  if (pathname.includes("courses"))
    return <CourseContext role={role} />;

  if (pathname.includes("students"))
    return <StudentContext role={role} />;

  if (pathname.includes("assignments"))
    return <AssignmentContext role={role} />;

  return <RoleDefault role={role} />;
}

/* ---------------- Default by Role ---------------- */

function RoleDefault({ role }: { role: string }) {
  if (role === "ADMIN") return <AdminDefault />;
  if (role === "TEACHER") return <TeacherDefault />;
  return <StudentDefault />;
}

/* ---------------- Context Panels ---------------- */

function CourseContext({ role }: { role: string }) {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">Course Insights</h3>
      <Item icon={<BookOpen size={16} />} label="Total Modules" value="8" />
      <Item icon={<Users size={16} />} label="Students" value="124" />
      <Item
        icon={<ClipboardList size={16} />}
        label="Assignments"
        value="12"
      />
      {role === "TEACHER" && <Action label="Add new lecture" />}
    </>
  );
}

function StudentContext({ role }: { role: string }) {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">Student Overview</h3>
      <Item icon={<Users size={16} />} label="Attendance" value="92%" />
      <Item
        icon={<ClipboardList size={16} />}
        label="Assignments"
        value="5 Pending"
      />
      {role === "ADMIN" && <Action label="Edit student record" />}
    </>
  );
}

function AssignmentContext({ role }: { role: string }) {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">Assignment Status</h3>
      <Item icon={<Clock size={16} />} label="Due In" value="2 Days" />
      <Item
        icon={<CheckCircle size={16} />}
        label="Submitted"
        value="18 / 24"
      />
      {role === "TEACHER" && <Action label="Grade submissions" />}
    </>
  );
}

/* ---------------- Role Defaults ---------------- */

function StudentDefault() {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">Your Activity</h3>
      <Feed title="Cold War Quiz due" time="Tomorrow" type="quiz" />
      <Feed title="Assignment graded" time="Today" type="assignment" />
      <Feed title="New lecture added" time="This week" type="lecture" />
    </>
  );
}

function TeacherDefault() {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">Class Activity</h3>
      <Feed title="3 assignments submitted" time="10 min ago" type="assignment" />
      <Feed title="Attendance updated" time="1 hour ago" type="system" />
      <Feed title="2 questions pending" time="Today" type="system" />
    </>
  );
}

function AdminDefault() {
  return (
    <>
      <h3 className="text-sm font-semibold mb-4">System Activity</h3>
      <Feed title="New user registered" time="2 min ago" type="system" />
      <Feed title="Course published" time="1 hour ago" type="lecture" />
      <Feed title="Server maintenance scheduled" time="Today" type="system" />
    </>
  );
}

/* ---------------- UI ---------------- */

function Item({ icon, label, value }: any) {
  return (
    <div className="flex justify-between items-center p-3 rounded-xl bg-white/70 border border-black/5 mb-2">
      <div className="flex items-center gap-3 text-sm text-gray-700">
        <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center text-yellow-600">
          {icon}
        </div>
        <span>{label}</span>
      </div>
      <span className="font-semibold text-sm text-gray-900">{value}</span>
    </div>
  );
}

function Feed({
  title,
  time,
  type = "default",
}: {
  title: string;
  time: string;
  type?: "quiz" | "assignment" | "lecture" | "system" | "default";
}) {
  const typeStyles = {
    quiz: {
      bg: "bg-blue-100",
      text: "text-blue-700",
      icon: <Clock size={16} />,
    },
    assignment: {
      bg: "bg-purple-100",
      text: "text-purple-700",
      icon: <ClipboardList size={16} />,
    },
    lecture: {
      bg: "bg-green-100",
      text: "text-green-700",
      icon: <BookOpen size={16} />,
    },
    system: {
      bg: "bg-red-100",
      text: "text-red-700",
      icon: <AlertCircle size={16} />,
    },
    default: {
      bg: "bg-gray-100",
      text: "text-gray-700",
      icon: <CheckCircle size={16} />,
    },
  };

  const style = typeStyles[type];

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/70 border border-black/5 mb-2">
      <div
        className={`w-9 h-9 rounded-lg flex items-center justify-center ${style.bg} ${style.text}`}
      >
        {style.icon}
      </div>

      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-gray-500">{time}</p>
      </div>
    </div>
  );
}

function Action({ label }: { label: string }) {
  return (
    <button className="w-full mt-4 py-2 rounded-lg bg-yellow-100 text-yellow-700 text-sm hover:bg-yellow-200 transition">
      {label}
    </button>
  );
}
