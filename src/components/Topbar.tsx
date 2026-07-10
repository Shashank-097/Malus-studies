"use client";

import { Bell, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import UserAvatar from "./UserAvatar";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Topbar() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  /* Fake unread for now (later connect to backend) */
  useEffect(() => {
    const stored = localStorage.getItem("notifications");
    if (stored) {
      const list = JSON.parse(stored);
      setUnread(list.filter((n: any) => !n.read).length);
    } else {
      setUnread(3); // default demo
    }
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/70 backdrop-blur-xl border-b border-black/5 flex items-center px-6">
      {/* Left Spacer */}
      <div className="w-48 hidden md:block" />

      {/* Search */}
      <div className="flex-1 flex justify-center">
        <div className="hidden md:flex items-center gap-2 w-full max-w-md rounded-xl bg-white/60 backdrop-blur border border-black/5 px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-yellow-300">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search classes, quizzes, users..."
            className="w-full bg-transparent outline-none text-sm text-gray-700 placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Link
          href="/dashboard/notifications"
          className="relative p-2 rounded-full text-gray-600 hover:bg-yellow-50 hover:text-yellow-700 transition"
        >
          <Bell size={20} />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[10px] font-bold text-white rounded-full bg-gradient-to-r from-yellow-400 to-green-500">
              {unread}
            </span>
          )}
        </Link>

        {/* User */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right leading-tight">
              <span className="text-sm font-medium">
                {user.name}
              </span>
              <span className="text-[11px] uppercase tracking-wide text-gray-500">
                {user.role}
              </span>
            </div>

            <UserAvatar
              name={user.name}
              email={user.email}
              avatar={user.avatar}
            />
          </div>
        )}
      </div>
    </header>
  );
}
