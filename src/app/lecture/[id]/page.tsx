"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import Card from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { isEnrolled } from "@/lib/enrollment";
import {
  markLectureCompleted,
  isLectureCompleted,
} from "@/lib/progress";

/* ---------------- TYPES ---------------- */

type Lecture = {
  id: string;
  title: string;
  duration: string;
  videoUrl?: string;
};

type Section = {
  id: string;
  title: string;
  lectures: Lecture[];
};

/* ---------------- STORAGE HELPERS ---------------- */

const findLectureWithContext = (lectureId: string) => {
  if (typeof window === "undefined") return null;

  const keys = Object.keys(localStorage).filter((k) =>
    k.startsWith("sections:")
  );

  for (const key of keys) {
    const sections: Section[] = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    for (const section of sections) {
      const index = section.lectures.findIndex(
        (l) => l.id === lectureId
      );

      if (index !== -1) {
        return {
          lecture: section.lectures[index],
          section,
          index,
          sections,
          courseKey: key.replace("sections:", ""),
        };
      }
    }
  }

  return null;
};

/* ---------------- PAGE ---------------- */

export default function LecturePlayerPage() {
  const { lectureId } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();

  const [data, setData] = useState<ReturnType<
    typeof findLectureWithContext
  > | null>(null);

  useEffect(() => {
    const found = findLectureWithContext(String(lectureId));
    setData(found);
  }, [lectureId]);

  const enrolled = useMemo(() => {
    if (!data) return false;
    return isEnrolled(data.courseKey);
  }, [data]);

  const completed = data
    ? isLectureCompleted(data.courseKey, data.lecture.id)
    : false;

  useEffect(() => {
    if (!loading && user?.role === "STUDENT" && !enrolled) {
      router.push(`/courses/${data?.courseKey}`);
    }
  }, [loading, user, enrolled, router, data]);

  if (loading) return null;
  if (!data) return <p className="p-10">Lecture not found</p>;

  const { lecture, section, index } = data;

  const allLectures = section.lectures;

  return (
    <section className="min-h-screen px-6 py-10 max-w-5xl mx-auto">
      {/* HEADER */}
      <Card className="mb-6">
        <h1 className="text-xl font-semibold">{lecture.title}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {lecture.duration}
        </p>
      </Card>

      {/* VIDEO */}
      <Card className="mb-6 p-0 overflow-hidden">
        {lecture.videoUrl ? (
          <video
            controls
            className="w-full h-[420px] bg-black"
            onEnded={() => {
              if (!completed) {
                markLectureCompleted(data.courseKey, lecture.id);
              }
            }}
          >
            <source src={lecture.videoUrl} />
          </video>
        ) : (
          <div className="h-[420px] flex items-center justify-center text-gray-500">
            No video attached to this lecture
          </div>
        )}
      </Card>

      {/* ACTIONS */}
      <div className="flex items-center justify-between gap-4">
        <button
          disabled={index === 0}
          onClick={() =>
            router.push(`/lecture/${allLectures[index - 1].id}`)
          }
          className="px-4 py-2 rounded-md border disabled:opacity-40"
        >
          ← Previous
        </button>

        <button
          onClick={() =>
            markLectureCompleted(data.courseKey, lecture.id)
          }
          className={`px-5 py-2 rounded-md font-medium ${
            completed
              ? "bg-green-500 text-white"
              : "bg-yellow-500 text-white"
          }`}
        >
          {completed ? "Completed" : "Mark as Completed"}
        </button>

        <button
          disabled={index === allLectures.length - 1}
          onClick={() =>
            router.push(`/lecture/${allLectures[index + 1].id}`)
          }
          className="px-4 py-2 rounded-md border disabled:opacity-40"
        >
          Next →
        </button>
      </div>
    </section>
  );
}
