"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DASHBOARD_MENU } from "./dashboardMenu";
import UserAvatar from "./UserAvatar";

export default function Sidebar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const menu = DASHBOARD_MENU[user.role];

  return (
    <aside className="hidden md:flex w-64 flex-col bg-white/70 backdrop-blur-xl border-r border-black/5 shadow-[4px_0_30px_rgba(0,0,0,0.05)]">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 font-semibold text-lg tracking-tight">
        <span className="bg-gradient-to-r from-yellow-500 to-green-500 bg-clip-text text-transparent">
          Malus Studies
        </span>
      </div>

      {/* Menu */}
      <nav className="flex-1 px-3 space-y-1">
        {menu.map((item) => (
          <SidebarItem
            key={item.label}
            label={item.label}
            href={item.href}
            Icon={item.icon}
            active={pathname === item.href}
          />
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-black/5 flex items-center gap-3">
        <UserAvatar
          name={user.name}
          email={user.email}
          avatar={user.avatar}
          
        />
        <div className="text-xs">
          <p className="font-medium leading-tight">{user.name}</p>
          <p className="text-gray-500 uppercase">{user.role}</p>
        </div>
      </div>
    </aside>
  );
}

function SidebarItem({ label, href, Icon, active }: any) {
  return (
    <Link
      href={href}
      className={`
        group flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium
        transition-all duration-200
        ${
          active
            ? "bg-gradient-to-r from-yellow-100 to-green-100 text-gray-900 shadow-sm"
            : "text-gray-600 hover:bg-yellow-50 hover:text-gray-900"
        }
        hover:translate-x-1
      `}
    >
      <Icon
        size={18}
        className={`
          ${
            active
              ? "text-yellow-600"
              : "text-gray-400 group-hover:text-yellow-600"
          }
        `}
      />
      <span>{label}</span>
    </Link>
  );
}
