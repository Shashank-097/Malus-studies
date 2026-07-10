"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";

const CLASSES = ["Class 6", "Class 7", "Class 8", "Class 9", "Class 10"];
const SUBJECTS = ["Mathematics", "Science", "English", "Social Science"];

export default function AssignModal({ teacher, onClose, onSave }: any) {
  const [assignments, setAssignments] = useState(
    teacher.assignments || []
  );

  const addAssignment = () => {
    setAssignments([...assignments, { classLevel: "", subject: "" }]);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <Card className="w-full max-w-lg">
        <h2 className="text-lg font-semibold mb-4">
          Assign Classes & Subjects
        </h2>

        <div className="space-y-4">
          {assignments.map((a: any, i: number) => (
            <div key={i} className="flex gap-3">
              <select
                value={a.classLevel}
                onChange={(e) => {
                  const copy = [...assignments];
                  copy[i].classLevel = e.target.value;
                  setAssignments(copy);
                }}
                className="border rounded-md px-2 py-1 w-1/2"
              >
                <option value="">Class</option>
                {CLASSES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>

              <select
                value={a.subject}
                onChange={(e) => {
                  const copy = [...assignments];
                  copy[i].subject = e.target.value;
                  setAssignments(copy);
                }}
                className="border rounded-md px-2 py-1 w-1/2"
              >
                <option value="">Subject</option>
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}

          <button onClick={addAssignment} className="text-sm text-green-600">
            + Add Another
          </button>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={() =>
              onSave({ ...teacher, assignments })
            }
            className="bg-yellow-500 text-white px-4 py-2 rounded-md"
          >
            Save
          </button>
        </div>
      </Card>
    </div>
  );
}
