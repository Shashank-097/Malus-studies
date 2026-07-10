"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import Card from "@/components/ui/Card";
import LectureModal, { Lecture } from "@/components/faculty/LectureModal";
import SectionModal, { Section } from "@/components/faculty/SectionModal";
import { useAuth } from "@/context/AuthContext";
import { canCreateContent, canDeleteContent } from "@/lib/permissions";
import { getFacultyCourse, saveFacultyCourse, Module } from "@/lib/facultyCourse";
import { pushNotification } from "@/lib/notifications";

import {
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  PlayCircle,
  Eye,
  EyeOff,
  BookOpen,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

/* ── Default modules ── */
const defaultModules: Module[] = [
  { id: "m1", title: "Module 1 — Introduction", lectures: [] },
];

/* ── Video Preview Modal ── */
function VideoPreviewModal({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
  const isYoutube =
    url.includes("youtube.com") || url.includes("youtu.be");

  const embedUrl = isYoutube
    ? url
        .replace("watch?v=", "embed/")
        .replace("youtu.be/", "www.youtube.com/embed/")
    : url;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl overflow-hidden w-full max-w-3xl shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <p className="font-semibold text-sm truncate">{title}</p>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>
        <div className="aspect-video bg-black">
          {isYoutube ? (
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : (
            <video src={url} controls className="w-full h-full" />
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Lecture Row ── */
function LectureRow({
  lec,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onPreview,
}: {
  lec: Lecture;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onPreview: () => void;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-black/5 bg-white hover:bg-yellow-50/40 transition group">
      {/* Drag handle (visual only) */}
      <GripVertical
        size={16}
        className="text-gray-300 group-hover:text-gray-400 cursor-grab shrink-0"
      />

      {/* Icon */}
      <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center shrink-0">
        <PlayCircle size={15} className="text-yellow-600" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{lec.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <Clock size={11} className="text-gray-400" />
          <p className="text-xs text-gray-400">{lec.duration}</p>
          {lec.videoUrl && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-50 text-green-600">
              Video attached
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
        {lec.videoUrl && (
          <button
            onClick={onPreview}
            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500"
            title="Preview video"
          >
            <Eye size={14} />
          </button>
        )}
        {canEdit && (
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-600"
            title="Edit"
          >
            <Pencil size={14} />
          </button>
        )}
        {canDelete && (
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════ */

export default function FacultyCourseEditor() {
  const { level, subject } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const courseKey = `${level}/${subject}`;

  const canEdit = canCreateContent(user, String(level), String(subject));
  const canDelete = canDeleteContent(user);

  /* ── State ── */
  const [modules, setModules] = useState<Module[]>([]);
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  /* Lecture modal */
  const [lectureOpen, setLectureOpen] = useState(false);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [editingLecture, setEditingLecture] = useState<Lecture | null>(null);

  /* Section modal */
  const [sectionOpen, setSectionOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);

  /* Video preview */
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);

  /* Toast */
  const [toast, setToast] = useState<string | null>(null);

  /* ── Guards ── */
  useEffect(() => {
    if (!user) return;
    if (!canEdit && user.role !== "ADMIN") router.replace("/dashboard");
  }, [user, canEdit, router]);

  /* ── Load ── */
  useEffect(() => {
    const data = getFacultyCourse(courseKey, defaultModules);
    setModules(data.modules);
    setStatus(data.status);
  }, [courseKey]);

  if (!user || (!canEdit && user.role !== "ADMIN")) return null;

  /* ── Helpers ── */
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const persist = (mods: Module[], st = status) => {
    setModules(mods);
    saveFacultyCourse(courseKey, { status: st, modules: mods });
  };

  /* Total counts */
  const totalLectures = modules.reduce((s, m) => s + m.lectures.length, 0);
  const totalDuration = modules
    .flatMap((m) => m.lectures)
    .map((l) => parseInt(l.duration) || 0)
    .reduce((a, b) => a + b, 0);

  /* ── Module actions ── */
  const addModule = (section: Section) => {
    const newMod: Module = { id: section.id, title: section.title, lectures: [] };
    const updated = [...modules, newMod];
    persist(updated);
    showToast(`Module "${section.title}" added`);
  };

  const updateModule = (section: Section) => {
    const updated = modules.map((m) =>
      m.id === section.id ? { ...m, title: section.title } : m
    );
    persist(updated);
    showToast("Module updated");
  };

  const deleteModule = (id: string) => {
    const updated = modules.filter((m) => m.id !== id);
    persist(updated);
    showToast("Module deleted");
  };

  const moveModule = (index: number, dir: "up" | "down") => {
    const copy = [...modules];
    const swap = dir === "up" ? index - 1 : index + 1;
    if (swap < 0 || swap >= copy.length) return;
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
    persist(copy);
  };

  /* ── Lecture actions ── */
  const saveLecture = (lecture: Lecture) => {
    const updated = modules.map((m) =>
      m.id === activeModule
        ? {
            ...m,
            lectures: editingLecture
              ? m.lectures.map((l) => (l.id === lecture.id ? lecture : l))
              : [...m.lectures, lecture],
          }
        : m
    );
    persist(updated);
    showToast(editingLecture ? "Lecture updated" : "Lecture added");
  };

  const deleteLecture = (modId: string, lecId: string) => {
    const updated = modules.map((m) =>
      m.id === modId
        ? { ...m, lectures: m.lectures.filter((l) => l.id !== lecId) }
        : m
    );
    persist(updated);
    showToast("Lecture deleted");
  };

  /* ── Publish toggle ── */
  const togglePublish = () => {
    const newStatus = status === "draft" ? "published" : "draft";
    setStatus(newStatus);
    persist(modules, newStatus);
    pushNotification(
      newStatus === "published" ? "Course Published" : "Course Unpublished",
      `${String(subject).replaceAll("-", " ")} is now ${newStatus}.`,
      newStatus === "published" ? "success" : "warning"
    );
    showToast(newStatus === "published" ? "Course published!" : "Course moved to draft");
  };

  return (
    <section className="grid grid-cols-12 gap-6">

      {/* ── HEADER ── */}
      <div className="col-span-12">
        <Card hover={false} className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold capitalize">
              {String(subject).replaceAll("-", " ")}
            </h1>
            <p className="text-sm text-gray-500 capitalize mt-0.5">
              {String(level).replaceAll("-", " ")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs px-3 py-1 rounded-full font-medium ${
                status === "published"
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {status === "published" ? "● Published" : "○ Draft"}
            </span>
            <button
              onClick={togglePublish}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                status === "draft"
                  ? "bg-green-500 hover:bg-green-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
            >
              {status === "draft" ? "Publish Course" : "Unpublish"}
            </button>
          </div>
        </Card>
      </div>

      {/* ── LEFT: MODULES ── */}
      <div className="col-span-12 lg:col-span-8 space-y-4">

        {modules.map((mod, index) => (
          <Card key={mod.id} hover={false}>
            {/* Module header */}
            <div className="flex items-center gap-2 mb-3">
              {/* Reorder */}
              <div className="flex flex-col gap-0.5">
                <button
                  onClick={() => moveModule(index, "up")}
                  disabled={index === 0}
                  className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronUp size={13} />
                </button>
                <button
                  onClick={() => moveModule(index, "down")}
                  disabled={index === modules.length - 1}
                  className="p-0.5 rounded hover:bg-gray-100 disabled:opacity-30"
                >
                  <ChevronDown size={13} />
                </button>
              </div>

              <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center shrink-0">
                <Layers size={14} className="text-yellow-600" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{mod.title}</h3>
                <p className="text-xs text-gray-400">
                  {mod.lectures.length} lecture{mod.lectures.length !== 1 ? "s" : ""}
                </p>
              </div>

              {/* Module actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCollapsed((c) => ({ ...c, [mod.id]: !c[mod.id] }))}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                  title={collapsed[mod.id] ? "Expand" : "Collapse"}
                >
                  {collapsed[mod.id] ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                </button>

                {canEdit && (
                  <button
                    onClick={() => {
                      setEditingSection({ id: mod.id, title: mod.title });
                      setSectionOpen(true);
                    }}
                    className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-600"
                    title="Edit module"
                  >
                    <Pencil size={14} />
                  </button>
                )}

                {canDelete && modules.length > 1 && (
                  <button
                    onClick={() => deleteModule(mod.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                    title="Delete module"
                  >
                    <Trash2 size={14} />
                  </button>
                )}

                {canEdit && (
                  <button
                    onClick={() => {
                      setActiveModule(mod.id);
                      setEditingLecture(null);
                      setLectureOpen(true);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium transition"
                  >
                    <Plus size={13} /> Add Lecture
                  </button>
                )}
              </div>
            </div>

            {/* Lectures */}
            {!collapsed[mod.id] && (
              <div className="space-y-2 mt-2">
                {mod.lectures.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-center border-2 border-dashed border-gray-100 rounded-xl">
                    <PlayCircle size={28} className="text-gray-200 mb-2" />
                    <p className="text-sm text-gray-400">No lectures yet</p>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setActiveModule(mod.id);
                          setEditingLecture(null);
                          setLectureOpen(true);
                        }}
                        className="mt-2 text-xs text-yellow-600 hover:underline"
                      >
                        + Add first lecture
                      </button>
                    )}
                  </div>
                ) : (
                  mod.lectures.map((lec) => (
                    <LectureRow
                      key={lec.id}
                      lec={lec}
                      canEdit={canEdit}
                      canDelete={canDelete}
                      onEdit={() => {
                        setActiveModule(mod.id);
                        setEditingLecture(lec);
                        setLectureOpen(true);
                      }}
                      onDelete={() => deleteLecture(mod.id, lec.id)}
                      onPreview={() =>
                        lec.videoUrl &&
                        setPreview({ url: lec.videoUrl, title: lec.title })
                      }
                    />
                  ))
                )}
              </div>
            )}
          </Card>
        ))}

        {/* Add module button */}
        {canEdit && (
          <button
            onClick={() => {
              setEditingSection(null);
              setSectionOpen(true);
            }}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl border-2 border-dashed border-yellow-300 text-yellow-600 hover:bg-yellow-50 text-sm font-medium transition"
          >
            <Plus size={16} /> Add New Module
          </button>
        )}
      </div>

      {/* ── RIGHT: SIDEBAR ── */}
      <div className="col-span-12 lg:col-span-4 space-y-4">

        {/* Course Stats */}
        <Card hover={false}>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Course Overview</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <Layers size={14} /> Modules
              </span>
              <span className="font-semibold text-gray-800">{modules.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <PlayCircle size={14} /> Total Lectures
              </span>
              <span className="font-semibold text-gray-800">{totalLectures}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <Clock size={14} /> Est. Duration
              </span>
              <span className="font-semibold text-gray-800">
                {totalDuration > 0 ? `~${totalDuration} min` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <BookOpen size={14} /> With Video
              </span>
              <span className="font-semibold text-gray-800">
                {modules.flatMap((m) => m.lectures).filter((l) => l.videoUrl).length}
              </span>
            </div>
          </div>
        </Card>

        {/* Publish status */}
        <Card hover={false}>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Publish Status</h3>

          <div className={`flex items-center gap-2 p-3 rounded-xl mb-4 ${
            status === "published"
              ? "bg-green-50 border border-green-200"
              : "bg-yellow-50 border border-yellow-200"
          }`}>
            {status === "published"
              ? <CheckCircle2 size={16} className="text-green-500 shrink-0" />
              : <AlertCircle size={16} className="text-yellow-500 shrink-0" />
            }
            <div>
              <p className={`text-sm font-semibold ${
                status === "published" ? "text-green-700" : "text-yellow-700"
              }`}>
                {status === "published" ? "Live for students" : "Not visible to students"}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {status === "published"
                  ? "Students can enroll and access content"
                  : "Publish when ready"}
              </p>
            </div>
          </div>

          <button
            onClick={togglePublish}
            className={`w-full py-2.5 rounded-xl text-sm font-medium transition ${
              status === "draft"
                ? "bg-green-500 hover:bg-green-600 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            {status === "draft"
              ? "✓ Publish Course"
              : "Move to Draft"}
          </button>
        </Card>

        {/* Checklist */}
        <Card hover={false}>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Publish Checklist</h3>
          <div className="space-y-2.5">
            {[
              { label: "At least 1 module", ok: modules.length > 0 },
              { label: "At least 1 lecture", ok: totalLectures > 0 },
              { label: "All lectures have titles", ok: modules.flatMap((m) => m.lectures).every((l) => !!l.title) },
              { label: "Videos attached", ok: modules.flatMap((m) => m.lectures).some((l) => !!l.videoUrl) },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                  item.ok ? "bg-green-100" : "bg-gray-100"
                }`}>
                  {item.ok
                    ? <CheckCircle2 size={11} className="text-green-500" />
                    : <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                  }
                </div>
                <p className={`text-xs ${item.ok ? "text-gray-700" : "text-gray-400"}`}>
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick add */}
        {canEdit && (
          <Card hover={false}>
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Quick Add</h3>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setEditingSection(null);
                  setSectionOpen(true);
                }}
                className="flex items-center gap-2 w-full py-2.5 px-3 rounded-xl text-xs bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-medium transition"
              >
                <Layers size={13} /> New Module
              </button>
              {modules.length > 0 && (
                <button
                  onClick={() => {
                    setActiveModule(modules[modules.length - 1].id);
                    setEditingLecture(null);
                    setLectureOpen(true);
                  }}
                  className="flex items-center gap-2 w-full py-2.5 px-3 rounded-xl text-xs bg-black/5 hover:bg-black/10 text-gray-600 font-medium transition"
                >
                  <PlayCircle size={13} /> New Lecture
                </button>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* ── MODALS ── */}
      <LectureModal
        open={lectureOpen}
        initial={editingLecture}
        onClose={() => setLectureOpen(false)}
        onSave={saveLecture}
      />

      <SectionModal
        open={sectionOpen}
        initial={editingSection}
        onClose={() => {
          setSectionOpen(false);
          setEditingSection(null);
        }}
        onSave={(section) => {
          if (editingSection) {
            updateModule(section);
          } else {
            addModule(section);
          }
        }}
      />

      {preview && (
        <VideoPreviewModal
          url={preview.url}
          title={preview.title}
          onClose={() => setPreview(null)}
        />
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 bg-gray-900 text-white text-sm rounded-2xl shadow-xl">
          {toast}
        </div>
      )}
    </section>
  );
}