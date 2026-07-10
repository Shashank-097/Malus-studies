"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Layers,
  Laptop,
  FlaskConical,
  Atom,
  Cpu,
  Calculator,
  Moon,
  Sun,
} from "lucide-react";

import { isEnrolled } from "@/lib/enrollment";

/* -------------------------
   Types
------------------------- */

type SchoolSubject = { name: string; icon?: React.ComponentType<any>; tag?: string };
type SchoolCoursesType = Record<string, SchoolSubject[]>;

type EngineeringCoursesType = Record<
  string,
  Record<string, Record<string, { subjects: string[] }>>
>;

/* -------------------------
   Data (unchanged)
------------------------- */

const schoolCourses: SchoolCoursesType = {
  "Class 6 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Geography", icon: Layers },
    { name: "Social and Political Life - 1", icon: BookOpen },
    { name: "History", icon: BookOpen },
    { name: "English", icon: BookOpen },
    { name: "Sanskrit", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
  ],
  "Class 7 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Sanskrit", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
  ],
  "Class 8 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Sanskrit", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
  ],
  "Class 9 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
    { name: "Information Technology", icon: Cpu },
    { name: "Artificial Intelligence", icon: Atom, tag: "AI" },
  ],
  "Class 10 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
    { name: "Computer Applications", icon: Cpu },
  ],
  "Class 11 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
    { name: "Computer Applications", icon: Cpu },
  ],
  "Class 12 (NCERT)": [
    { name: "Mathematics", icon: Calculator },
    { name: "Science", icon: FlaskConical },
    { name: "Social Science", icon: Layers },
    { name: "English", icon: BookOpen },
    { name: "Hindi", icon: BookOpen },
    { name: "Computer Applications", icon: Cpu },
  ],
};

const engineeringCourses: EngineeringCoursesType = {
  ECE: {
    "1st Year": {
      "Semester I": {
        subjects: [
          "Engineering Physics",
          "Engineering Chemistry",
          "Engineering Mathematics I",
          "Programming for Problem Solving",
          "Basic Electronics Engineering",
          "Basic Electrical Engineering",
          "Environment & Ecology",
        ],
      },
      "Semester II": {
        subjects: [
          "Engineering Mathematics II",
          "Programming for Problem Solving (continued)",
          "Workshop Practice",
          "Soft Skills",
        ],
      },
    },
  },
};

/* -------------------------
   Utils
------------------------- */

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0 } };

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

function IconWrapper({ Icon }: { Icon?: React.ComponentType<any> }) {
  if (!Icon) return null;
  return <Icon className="inline w-5 h-5 text-yellow-500 mr-2" />;
}

/* -------------------------
   Main Component
------------------------- */

export default function CoursesPage() {
  const [tab, setTab] = useState<"school" | "engineering">("school");
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const toggleOpen = useCallback((key: string) => {
    setOpenAccordions((s) => ({ ...s, [key]: !s[key] }));
  }, []);

  const schoolEntries = useMemo(() => Object.entries(schoolCourses), []);
  const engEntries = useMemo(() => Object.entries(engineeringCourses), []);

  return (
    <section className="min-h-screen py-16 px-6 bg-gradient-to-b from-yellow-50 via-white to-yellow-100">
      <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.6 }} className="max-w-6xl mx-auto">
        {/* Header */}
        <h1 className="text-4xl font-extrabold text-center mb-10">
          Explore Our <span className="text-yellow-500">Courses</span>
        </h1>

        {/* Tabs */}
        <div className="flex justify-center gap-4 mb-10">
          <button onClick={() => setTab("school")} className={tab === "school" ? "bg-yellow-500 text-white px-6 py-2 rounded-full" : "px-6 py-2 rounded-full bg-white"}>
            School
          </button>
          <button onClick={() => setTab("engineering")} className={tab === "engineering" ? "bg-yellow-500 text-white px-6 py-2 rounded-full" : "px-6 py-2 rounded-full bg-white"}>
            Engineering
          </button>
        </div>

        {/* Content */}
        {tab === "school" && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schoolEntries.map(([cls, subjects]) => {
              const open = openAccordions[cls];
              return (
                <div key={cls} className="bg-white rounded-xl shadow">
                  <button onClick={() => toggleOpen(cls)} className="w-full p-5 flex justify-between items-center">
                    <span className="font-semibold">{cls}</span>
                    {open ? <ChevronUp /> : <ChevronDown />}
                  </button>

                  {open && (
                    <ul className="px-6 pb-4 space-y-2">
                      {subjects.map((s) => {
                        const key = `${slugify(cls)}/${slugify(s.name)}`;
                        return (
                          <li key={s.name}>
                            <Link href={`/courses/${key}`} className="flex items-center gap-2 hover:text-yellow-600">
                              <IconWrapper Icon={s.icon} />
                              {s.name}
                              {isEnrolled(key) && (
                                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                                  Enrolled
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "engineering" && (
          <div className="space-y-6">
            {engEntries.map(([branch, years]) => (
              <div key={branch} className="bg-white rounded-xl shadow p-5">
                <h2 className="text-lg font-semibold mb-2">{branch}</h2>
                {Object.values(years).flatMap((y) =>
                  Object.values(y).flatMap((s) =>
                    s.subjects.map((sub) => {
                      const key = `${slugify(branch)}/${slugify(sub)}`;
                      return (
                        <Link key={sub} href={`/courses/${key}`} className="block hover:text-yellow-600">
                          {sub} {isEnrolled(key) && <span className="text-xs text-green-600 ml-2">● Enrolled</span>}
                        </Link>
                      );
                    })
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
