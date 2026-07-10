"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import ActivityPanel from "@/components/dashboard/ActivityPanel";

import StudentDashboard from "@/components/dashboard/StudentDashboard";
import FacultyDashboard from "@/components/dashboard/FacultyDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <DashboardLayout rightPanel={<ActivityPanel />}>
      {user.role === "STUDENT" && <StudentDashboard />}
      {user.role === "TEACHER" && <FacultyDashboard />}
      {user.role === "ADMIN" && <AdminDashboard />}
    </DashboardLayout>
  );
}
