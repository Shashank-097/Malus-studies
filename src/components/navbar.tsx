"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Menu, X, ChevronDown, LayoutDashboard, User, LogOut } from "lucide-react";

const NAV_LINKS = [
  { href: "/",        label: "Home" },
  { href: "/about",   label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/contact", label: "Contact" },
];

/* ── MS Logo ── */
function MSLogo() {
  return (
    <svg
      width="34" height="34" viewBox="0 0 36 36"
      fill="none" xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="#15803D" />
      <path d="M36 9V27C36 31.9706 31.9706 36 27 36H9L36 9Z" fill="#0F5C2C" />
      <text x="12.5" y="21.5" fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700" fontSize="15" fill="white" textAnchor="middle">M</text>
      <text x="24.5" y="27" fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="700" fontSize="15" fill="white" textAnchor="middle">S</text>
    </svg>
  );
}

/* ── Avatar initials fallback ── */
function UserAvatar({
  name, email, avatar,
}: {
  name?: string; email: string; avatar?: string;
}) {
  const initials = name
    ? name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : email[0].toUpperCase();

  if (avatar) {
    return (
      <img
        src={avatar} alt={name ?? email}
        className="w-8 h-8 rounded-full object-cover border border-[#E4EFE6]"
      />
    );
  }

  return (
    <div className="w-8 h-8 rounded-full bg-[#15803D] flex items-center justify-center text-white text-xs font-bold shrink-0">
      {initials}
    </div>
  );
}

/* ── Role badge colour ── */
const ROLE_COLORS: Record<string, string> = {
  ADMIN:   "bg-red-100 text-red-700",
  TEACHER: "bg-blue-100 text-blue-700",
  STUDENT: "bg-green-100 text-green-700",
};

/* ══════════════════════════════════
   MAIN NAVBAR
══════════════════════════════════ */

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const pathname  = usePathname();
  const router    = useRouter();

  const [open, setOpen]           = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  /* Close dropdown on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* Close on Escape */
  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") { setOpen(false); setMobileOpen(false); }
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  /* Scroll shadow */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* Lock body scroll on mobile menu */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const handleLogout = async () => {
    setLoggingOut(true);
    setOpen(false);
    setMobileOpen(false);
    await logout();
    setLoggingOut(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 h-16 bg-white/95 backdrop-blur-md border-b border-[#E4EFE6] transition-shadow duration-300 ${
        scrolled ? "shadow-sm" : "shadow-none"
      }`}
    >
      <nav className="max-w-7xl mx-auto h-full flex items-center justify-between px-6 lg:px-8">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <MSLogo />
          <span className="font-semibold text-lg tracking-tight text-[#1C231D] leading-none">
            Malus <span className="text-[#15803D]">Studies</span>
          </span>
        </Link>

        {/* ── Desktop nav links ── */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`relative px-3.5 py-1.5 text-sm font-medium rounded-full transition-colors duration-200 ${
                  isActive(link.href)
                    ? "text-[#15803D]"
                    : "text-[#4A4F4B] hover:text-[#1C231D]"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute left-3.5 right-3.5 -bottom-0.5 h-0.5 rounded-full bg-[#15803D]" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        {/* ── Desktop auth ── */}
        <div className="hidden md:flex items-center">

          {/* Loading state — show skeleton */}
          {loading && (
            <div className="w-28 h-8 rounded-full bg-gray-100 animate-pulse" />
          )}

          {/* Not logged in */}
          {!loading && !user && (
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold bg-[#15803D] text-white rounded-full shadow-sm hover:bg-[#0F5C2C] transition-colors duration-200"
            >
              Login / Register
            </Link>
          )}

          {/* Logged in — avatar dropdown */}
          {!loading && user && (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={open}
                className="flex items-center gap-1.5 p-1 pr-2.5 rounded-full border border-transparent hover:border-[#E4EFE6] hover:bg-[#F5FAF6] transition-colors duration-200"
              >
                <UserAvatar name={user.name} email={user.email} avatar={user.avatar} />
                <div className="text-left hidden lg:block">
                  <p className="text-xs font-semibold text-[#1C231D] leading-none max-w-[100px] truncate">
                    {user.name ?? user.email.split("@")[0]}
                  </p>
                  <p className="text-[10px] text-[#8A8F8B] mt-0.5">
                    {user.role}
                  </p>
                </div>
                <ChevronDown
                  size={15}
                  className={`text-[#4A4F4B] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                />
              </button>

              {/* Dropdown */}
              {open && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl ring-1 ring-black/5 overflow-hidden z-50"
                >
                  {/* User info */}
                  <div className="px-4 py-3 border-b border-[#EEF3EE]">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={user.name} email={user.email} avatar={user.avatar} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C231D] truncate">
                          {user.name ?? "No name"}
                        </p>
                        <p className="text-xs text-[#8A8F8B] truncate">{user.email}</p>
                      </div>
                    </div>
                    <span className={`mt-2 inline-block text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      ROLE_COLORS[user.role] ?? "bg-gray-100 text-gray-600"
                    }`}>
                      {user.role}
                    </span>
                  </div>

                  {/* Links */}
                  <div className="py-1">
                    <Link href="/dashboard" onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#4A4F4B] hover:bg-[#F5FAF6] transition-colors">
                      <LayoutDashboard size={14} className="text-[#15803D]" /> Dashboard
                    </Link>
                    <Link href="/dashboard/settings" onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#4A4F4B] hover:bg-[#F5FAF6] transition-colors">
                      <User size={14} className="text-[#15803D]" /> Profile & Settings
                    </Link>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-[#EEF3EE] py-1">
                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#B3261E] hover:bg-[#FBEEED] transition-colors disabled:opacity-50"
                    >
                      <LogOut size={14} />
                      {loggingOut ? "Signing out…" : "Sign out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Mobile toggle ── */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden p-1.5 rounded-full text-[#1C231D] hover:bg-[#F5FAF6] transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* ── Mobile menu ── */}
      <div className={`md:hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${
        mobileOpen ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"
      }`}>
        <div className="bg-white border-t border-[#E4EFE6] px-6 py-5">

          {/* Nav links */}
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2.5 rounded-xl text-base font-medium transition-colors ${
                    isActive(link.href)
                      ? "text-[#15803D] bg-[#EFF8F0]"
                      : "text-[#4A4F4B] hover:bg-[#F5FAF6]"
                  }`}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Auth section */}
          <div className="mt-4 pt-4 border-t border-[#EEF3EE]">
            {!user ? (
              <Link href="/login" onClick={() => setMobileOpen(false)}
                className="block text-center px-5 py-3 bg-[#15803D] text-white rounded-full font-semibold hover:bg-[#0F5C2C] transition-colors">
                Login / Register
              </Link>
            ) : (
              <div className="flex flex-col gap-1">
                {/* User info */}
                <div className="flex items-center gap-3 px-3 py-2 mb-1">
                  <UserAvatar name={user.name} email={user.email} avatar={user.avatar} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C231D] truncate">
                      {user.name ?? user.email.split("@")[0]}
                    </p>
                    <p className="text-xs text-[#8A8F8B] truncate">{user.email}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold mt-0.5 inline-block ${
                      ROLE_COLORS[user.role] ?? "bg-gray-100 text-gray-600"
                    }`}>
                      {user.role}
                    </span>
                  </div>
                </div>

                <Link href="/dashboard" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-[#4A4F4B] hover:bg-[#F5FAF6] transition-colors">
                  <LayoutDashboard size={15} className="text-[#15803D]" /> Dashboard
                </Link>
                <Link href="/dashboard/settings" onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-[#4A4F4B] hover:bg-[#F5FAF6] transition-colors">
                  <User size={15} className="text-[#15803D]" /> Profile & Settings
                </Link>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex items-center gap-2 text-left px-3 py-2.5 rounded-xl text-sm text-[#B3261E] hover:bg-[#FBEEED] transition-colors disabled:opacity-50"
                >
                  <LogOut size={15} />
                  {loggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}