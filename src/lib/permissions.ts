import { User } from "@/context/AuthContext";

/* ── Can create / edit content ── */
export function canCreateContent(
  user: User | null,
  level: string,
  subject: string
): boolean {
  if (!user) return false;
  if (user.role === "ADMIN") return true;

  if (user.role === "TEACHER") {
    return (
      Array.isArray(user.assignedCourses) &&
      user.assignedCourses.some(
        (c) =>
          c.level?.toLowerCase() === level?.toLowerCase() &&
          c.subject?.toLowerCase() === subject?.toLowerCase()
      )
    );
  }

  return false;
}

/* ── Can delete content (ADMIN only) ── */
export function canDeleteContent(user: User | null): boolean {
  return user?.role === "ADMIN";
}

/* ── Can publish / unpublish a course ── */
export function canPublishCourse(
  user: User | null,
  level: string,
  subject: string
): boolean {
  if (!user) return false;
  if (user.role === "ADMIN") return true;

  if (user.role === "TEACHER") {
    return (
      Array.isArray(user.assignedCourses) &&
      user.assignedCourses.some(
        (c) =>
          c.level?.toLowerCase() === level?.toLowerCase() &&
          c.subject?.toLowerCase() === subject?.toLowerCase()
      )
    );
  }

  return false;
}

/* ── Can view admin-only pages ── */
export function isAdmin(user: User | null): boolean {
  return user?.role === "ADMIN";
}

/* ── Can manage their own courses (teacher or admin) ── */
export function canManageCourses(user: User | null): boolean {
  return user?.role === "ADMIN" || user?.role === "TEACHER";
}