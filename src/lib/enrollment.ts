const STORAGE_KEY = "enrollments";

export function getEnrollments(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function isEnrolled(key: string): boolean {
  const enrollments = getEnrollments();
  return !!enrollments[key];
}

export function enroll(key: string) {
  const enrollments = getEnrollments();
  enrollments[key] = true;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enrollments));
}
