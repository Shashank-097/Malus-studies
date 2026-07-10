"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";

export default function CreateUserModal({ onClose, onCreate }: any) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Create User</h2>

        <input
          placeholder="Name"
          className="w-full border p-2 mb-3"
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Email"
          className="w-full border p-2 mb-3"
          onChange={(e) => setEmail(e.target.value)}
        />

        <select
          className="w-full border p-2"
          onChange={(e) => setRole(e.target.value)}
        >
          <option>STUDENT</option>
          <option>TEACHER</option>
          <option>ADMIN</option>
        </select>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={() =>
              onCreate({
                id: crypto.randomUUID(),
                name,
                email,
                role,
                assignments: role === "TEACHER" ? [] : undefined,
              })
            }
            className="bg-yellow-500 text-white px-4 py-2 rounded-md"
          >
            Create
          </button>
        </div>
      </Card>
    </div>
  );
}
