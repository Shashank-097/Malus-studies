import {
  LayoutDashboard,
  Video,
  Calendar,
  FileText,
  Bell,
  Upload,
  Users,
} from "lucide-react";

export type Role = "STUDENT" | "TEACHER" | "ADMIN";

export const DASHBOARD_MENU: Record<
  Role,
  {
    label: string;
    href: string;
    icon: any;
  }[]
> = {
  STUDENT: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Recorded Classes",
      href: "/dashboard/classes",
      icon: Video,
    },
    {
      label: "Live Classes",
      href: "/dashboard/live",
      icon: Calendar,
    },
    {
      label: "Quizzes",
      href: "/dashboard/quizzes",
      icon: FileText,
    },
    {
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: Bell,
    },
  ],

  TEACHER: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Upload Videos",
      href: "/dashboard/classes",
      icon: Upload,
    },
    {
      label: "Live Classes",
      href: "/dashboard/live",
      icon: Calendar,
    },
    {
      label: "Quizzes",
      href: "/dashboard/quizzes",
      icon: FileText,
    },
    {
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: Bell,
    },
  ],

  ADMIN: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Manage Users",
      href: "/dashboard/users",
      icon: Users,
    },
    {
      label: "Upload Videos",
      href: "/dashboard/classes",
      icon: Upload,
    },
    {
      label: "Live Classes",
      href: "/dashboard/live",
      icon: Calendar,
    },
    {
      label: "Quizzes",
      href: "/dashboard/quizzes",
      icon: FileText,
    },
    {
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: Bell,  
    },
  ],
};
