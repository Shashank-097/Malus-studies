"use client";

import React, { useState, useEffect } from "react";
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Lottie from "lottie-react";
import Loginanimation from "../../animations/login.json";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [form, setForm]       = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [shake, setShake]     = useState(false);

  /* ── Redirect as soon as user is available in context ── */
  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
    }
  }, [user, authLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: err } = await login(form.email, form.password);

    if (err) {
      let msg = "Something went wrong. Please try again.";

      if (err.includes("Invalid login") || err.includes("invalid_credentials")) {
        msg = "Incorrect email or password.";
      } else if (err.includes("Email not confirmed")) {
        msg = "Please verify your email first, or ask your admin to confirm your account.";
      } else if (err.includes("Too many requests")) {
        msg = "Too many attempts. Please wait a moment and try again.";
      } else {
        msg = err;
      }

      setError(msg);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setLoading(false);
      return;
    }

    // ✅ Don't manually redirect here
    // The useEffect above watches user from AuthContext
    // and redirects once onAuthStateChange fires and sets the user
    setLoading(false);
  };

  /* Show spinner while checking existing session */
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00]">
        <div className="w-10 h-10 rounded-full border-4 border-white border-t-transparent animate-spin" />
      </div>
    );
  }

  /* Already logged in — redirect happening */
  if (user) return null;

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00] p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2"
      >
        {/* ── Left panel ── */}
        <motion.div
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="hidden md:flex flex-col items-center justify-center p-12 bg-gradient-to-br from-[#FF9D00] to-[#FFCF71] relative overflow-hidden"
        >
          <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full bg-white/10" />

          <Lottie
            animationData={Loginanimation}
            loop
            autoplay
            className="w-72 h-72 relative z-10"
          />

          <div className="relative z-10 text-center mt-2">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-3xl">🍋</span>
              <span className="text-xl font-bold text-black">Lemon Studies</span>
            </div>
            <h2 className="text-2xl font-bold text-black">Welcome back!</h2>
            <p className="mt-2 text-sm text-black/70 max-w-xs">
              Sign in to continue your learning journey and access your
              personalized dashboard.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {["📚 Courses", "🎥 Live Classes", "📝 Quizzes", "🤖 AI Tutor"].map((f) => (
                <span
                  key={f}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/20 text-black font-medium"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Right: Form ── */}
        <motion.div
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="p-8 md:p-12 flex items-center justify-center"
        >
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="flex items-center gap-2 mb-6 md:hidden">
              <span className="text-2xl">🍋</span>
              <span className="font-bold text-gray-900">Lemon Studies</span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-1">Sign in</h1>
            <p className="text-sm text-gray-500 mb-8">
              Don't have an account?{" "}
              <a
                href="/register"
                className="text-[#FF9D00] font-semibold hover:underline"
              >
                Create one free
              </a>
            </p>

            <motion.form
              onSubmit={handleSubmit}
              animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <input
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition text-gray-900 placeholder:text-gray-400"
                  />
                  <Mail
                    size={16}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-gray-700">
                    Password
                  </label>
                  <a
                    href="/forgot-password"
                    className="text-xs text-[#FF9D00] hover:underline font-medium"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <input
                    name="password"
                    type={showPwd ? "text" : "password"}
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition text-gray-900 placeholder:text-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl"
                  >
                    <AlertCircle size={15} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Remember me */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded accent-[#FF9D00]"
                />
                <span className="text-sm text-gray-600">Keep me signed in</span>
              </label>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#FF9D00] hover:bg-[#e88c00] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition shadow-md shadow-orange-200 hover:shadow-lg text-sm"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <Lock size={15} /> Sign in <ArrowRight size={15} />
                  </>
                )}
              </button>
            </motion.form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400">Quick access</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            {/* Demo accounts */}
            <div className="space-y-2">
              <p className="text-xs text-gray-400 text-center mb-2">
                Click to autofill demo credentials
              </p>
              {[
                {
                  role: "Student",
                  email: "student@test.com",
                  color: "bg-green-50 hover:bg-green-100 text-green-700 border-green-200",
                },
                {
                  role: "Teacher",
                  email: "faculty@test.com",
                  color: "bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200",
                },
                {
                  role: "Admin",
                  email: "admin@test.com",
                  color: "bg-red-50 hover:bg-red-100 text-red-700 border-red-200",
                },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => setForm({ email: d.email, password: "demo1234" })}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs font-medium transition ${d.color}`}
                >
                  <span className="font-semibold">{d.role}</span>
                  <span className="opacity-60 ml-1">— {d.email}</span>
                </button>
              ))}
              <p className="text-[10px] text-gray-400 text-center">
                Password:{" "}
                <code className="bg-gray-100 px-1 rounded">demo1234</code>
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </main>
  );
}