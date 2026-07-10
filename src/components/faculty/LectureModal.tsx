"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";

/* ---------------- TYPES ---------------- */

export type Lecture = {
  id: string;
  title: string;
  duration: string;
  videoUrl?: string;
};

/* ---------------- COMPONENT ---------------- */

export default function LectureModal({
  open,
  onClose,
  onSave,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (lecture: Lecture) => void;
  initial?: Lecture | null;
}) {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  /* ---------------- HYDRATE ---------------- */

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setDuration(initial.duration);
      setVideoUrl(initial.videoUrl || "");
    } else {
      setTitle("");
      setDuration("");
      setVideoUrl("");
    }
  }, [initial, open]);

  if (!open) return null;

  /* ---------------- SAVE ---------------- */

  const handleSave = () => {
    if (!title || !duration) return;

    onSave({
      id: initial?.id || crypto.randomUUID(),
      title,
      duration,
      videoUrl: videoUrl || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {initial ? "Edit Lecture" : "Add Lecture"}
        </h2>

        <div className="space-y-4">
          {/* TITLE */}
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Lecture title"
            className="w-full border rounded-md px-3 py-2"
          />

          {/* DURATION */}
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Duration (e.g. 25 min)"
            className="w-full border rounded-md px-3 py-2"
          />

          {/* VIDEO URL */}
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL (YouTube or MP4)"
            className="w-full border rounded-md px-3 py-2"
          />

          <p className="text-xs text-gray-500">
            Supports YouTube links or direct MP4 URLs
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-md"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-green-600 text-white rounded-md"
          >
            Save
          </button>
        </div>
      </Card>
    </div>
  );
}
