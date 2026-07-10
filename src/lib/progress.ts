const STORAGE_KEY = "lecture_progress";

export function getProgress(courseKey: string): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return data[courseKey] || {};
  } catch {
    return {};
  }
}

export function isLectureCompleted(courseKey: string, lectureId: string) {
  return !!getProgress(courseKey)[lectureId];
}

export function markLectureCompleted(courseKey: string, lectureId: string) {
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  const course = all[courseKey] || {};

  course[lectureId] = true;
  all[courseKey] = course;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function getCompletionPercent(
  courseKey: string,
  totalLectures: number
) {
  const progress = getProgress(courseKey);
  const completed = Object.values(progress).filter(Boolean).length;
  return Math.round((completed / totalLectures) * 100);
}
