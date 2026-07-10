"use client";

import Card from "@/components/ui/Card";

export default function AlertModal({ user, onClose }: any) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">
          Send Alert to {user.name}
        </h2>

        <textarea
          className="w-full border p-2 h-24"
          placeholder="Message..."
        />

        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose}>Cancel</button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-md">
            Send
          </button>
        </div>
      </Card>
    </div>
  );
}
