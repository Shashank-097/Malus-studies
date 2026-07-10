"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Card from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { enroll, isEnrolled } from "@/lib/enrollment";
import {
  isLectureCompleted,
  getCompletionPercent,
} from "@/lib/progress";

/* ---------------- TYPES ---------------- */

type Lecture = {
  id: string;
  title: string;
  duration: string;
};

type Section = {
  id: string;
  title: string;
  lectures: Lecture[];
};

/* ---------------- STORAGE ---------------- */

const getSections = (key: string): Section[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(`sections:${key}`);
  return stored ? JSON.parse(stored) : [];
};

/* ---------------- UI ---------------- */

function LectureCard({
  title,
  duration,
  locked,
  completed,
  onOpen,
}: {
  title: string;
  duration: string;
  locked: boolean;
  completed: boolean;
  onOpen: () => void;
}) {
  return (
    <div
      onClick={() => !locked && onOpen()}
      className={`flex items-center justify-between p-4 rounded-lg border transition
        ${
          locked
            ? "bg-gray-50 text-gray-400 border-dashed cursor-not-allowed"
            : completed
            ? "bg-green-50 border-green-300 cursor-pointer"
            : "bg-white hover:bg-yellow-50 cursor-pointer"
        }`}
    >
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-xs text-gray-500">{duration}</p>
      </div>

      <span className="text-sm">
        {locked ? "🔒 Locked" : completed ? "✔ Completed" : "▶ Watch"}
      </span>
    </div>
  );
}

/* ---------------- PAGE ---------------- */

export default function SubjectPage() {
  const { level, subject } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const courseKey = `${String(level)}/${String(subject)}`;

  const [sections, setSections] = useState<Section[]>([]);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    setSections(getSections(courseKey));
    setEnrolled(isEnrolled(courseKey));
  }, [courseKey]);

  const totalLectures = sections.reduce(
    (sum, s) => sum + s.lectures.length,
    0
  );

  const completionPercent = getCompletionPercent(
    courseKey,
    totalLectures
  );

  return (
    <section className="min-h-screen px-6 py-12 max-w-5xl mx-auto space-y-6">
      {/* HEADER */}
      <Card>
        <h1 className="text-2xl font-semibold capitalize">
          {String(subject).replaceAll("-", " ")}
        </h1>
        <p className="text-sm text-gray-500 capitalize">
          {String(level).replaceAll("-", " ")}
        </p>
      </Card>

      {/* ENROLL (Students only) */}
      {user?.role === "STUDENT" && (
        <div>
          <button
            disabled={enrolled}
            onClick={() => {
              enroll(courseKey);
              setEnrolled(true);
            }}
            className={`px-5 py-2 rounded-md font-medium ${
              enrolled
                ? "bg-green-500 text-white"
                : "bg-yellow-500 text-white"
            }`}
          >
            {enrolled ? "Enrolled" : "Enroll"}
          </button>
        </div>
      )}

      {/* CONTENT */}
      {sections.map((section) => (
        <Card key={section.id}>
          <h3 className="font-semibold mb-3">
            {section.title}
          </h3>

          <div className="space-y-2">
            {section.lectures.length === 0 && (
              <p className="text-sm text-gray-500">
                No lectures in this section
              </p>
            )}

            {section.lectures.map((lec) => (
              <LectureCard
                key={lec.id}
                title={lec.title}
                duration={lec.duration}
                locked={user?.role === "STUDENT" && !enrolled}
                completed={isLectureCompleted(courseKey, lec.id)}
                onOpen={() => router.push(`/lecture/${lec.id}`)}
              />
            ))}
          </div>
        </Card>
      ))}

      {/* PROGRESS */}
      {user?.role === "STUDENT" && enrolled && (
        <Card>
          <h3 className="font-semibold mb-2">
            Progress
          </h3>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="h-3 bg-green-500 transition-all"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <p className="text-sm mt-2">
            {completionPercent}% completed
          </p>
        </Card>
      )}
    </section>
  );
}
