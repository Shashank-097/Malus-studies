"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";

export type Section = {
  id: string;
  title: string;
};

export default function SectionModal({
  open,
  onClose,
  onSave,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (section: Section) => void;
  initial?: Section | null;
}) {
  const [title, setTitle] = useState("");

  useEffect(() => {
    setTitle(initial?.title || "");
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center">
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          {initial ? "Edit Section" : "Add Section"}
        </h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Section title"
          className="w-full border rounded-lg px-3 py-2"
        />

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg"
          >
            Cancel
          </button>

          <button
            onClick={() => {
              if (!title.trim()) return;
              onSave({
                id: initial?.id || crypto.randomUUID(),
                title: title.trim(),
              });
              onClose();
            }}
            className="px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            Save
          </button>
        </div>
      </Card>
    </div>
  );
}
