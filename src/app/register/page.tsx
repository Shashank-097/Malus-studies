"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, Lock, Eye, EyeOff, CheckCircle2, ArrowRight, AlertCircle, XCircle } from "lucide-react";
import Lottie from "lottie-react";
import Loginanimation from "../../animations/login.json";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

/* ── Password strength ── */
function getStrength(pwd: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pwd.length >= 8)         score++;
  if (/[A-Z]/.test(pwd))       score++;
  if (/[0-9]/.test(pwd))       score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const levels = [
    { label: "",         color: "bg-gray-200" },
    { label: "Weak",     color: "bg-red-400" },
    { label: "Fair",     color: "bg-yellow-400" },
    { label: "Good",     color: "bg-blue-400" },
    { label: "Strong",   color: "bg-green-500" },
  ];
  return { score, ...levels[score] };
}

/* ── Requirement row ── */
function Req({ met, text }: { met: boolean; text: string }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs transition ${met ? "text-green-600" : "text-gray-400"}`}>
      {met ? <CheckCircle2 size={11}/> : <XCircle size={11}/>}
      {text}
    </div>
  );
}

export default function RegisterPage() {
  const { register, user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "", email: "", password: "", confirmPassword: "",
  });
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError]             = useState("");
  const [success, setSuccess]         = useState(false);
  const [loading, setLoading]         = useState(false);
  const [agreed, setAgreed]           = useState(false);

  useEffect(() => {
    if (!authLoading && user) router.replace("/dashboard");
  }, [user, authLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const strength = getStrength(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    /* Validation */
    if (!form.fullName.trim()) { setError("Please enter your full name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError("Please enter a valid email address."); return; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return; }
    if (!agreed) { setError("Please accept the terms and conditions."); return; }

    setLoading(true);
    const { error: err } = await register(form.fullName.trim(), form.email, form.password);
    setLoading(false);

    if (err) {
      const msg = err.includes("already registered")
        ? "An account with this email already exists."
        : err.includes("Password")
        ? "Password is too weak. Try adding numbers and symbols."
        : err;
      setError(msg);
      return;
    }

    setSuccess(true);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00]">
        <div className="w-10 h-10 rounded-full border-4 border-white border-t-transparent animate-spin"/>
      </div>
    );
  }

  /* Success screen */
  if (success) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00] p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl shadow-2xl p-12 max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={36} className="text-green-500"/>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Created!</h2>
          <p className="text-gray-500 text-sm mb-2">
            Welcome to Lemon Studies, <strong>{form.fullName}</strong>!
          </p>
          <p className="text-sm text-gray-400 mb-8">
            Check your email <strong className="text-gray-600">{form.email}</strong> for a confirmation link, then sign in.
          </p>
          <a href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FF9D00] hover:bg-[#e88c00] text-white font-semibold transition shadow-md shadow-orange-200">
            Go to Sign In <ArrowRight size={16}/>
          </a>
        </motion.div>
      </main>
    );
  }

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
          initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="hidden md:flex flex-col items-center justify-center p-12 bg-gradient-to-br from-[#FF9D00] to-[#FFCF71] relative overflow-hidden"
        >
          <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/10"/>
          <div className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full bg-white/10"/>

          <Lottie animationData={Loginanimation} loop autoplay className="w-64 h-64 relative z-10"/>

          <div className="relative z-10 text-center mt-4">
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-3xl"></span>
              <span className="text-xl font-bold text-black">Malus Studies</span>
            </div>
            <h2 className="text-2xl font-bold text-black">Join thousands of learners</h2>
            <p className="mt-2 text-sm text-black/70 max-w-xs">
              Create your free account and start learning with interactive videos, quizzes, and live classes.
            </p>

            {/* Social proof */}
            <div className="mt-6 flex items-center justify-center gap-3">
              <div className="flex -space-x-2">
                {["A","B","C","D"].map((l) => (
                  <div key={l} className="w-8 h-8 rounded-full bg-white/30 border-2 border-white flex items-center justify-center text-xs font-bold text-black">{l}</div>
                ))}
              </div>
              <p className="text-xs text-black/70 text-left">
                <span className="font-bold text-black">1,200+</span><br/>students learning
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Right: Form ── */}
        <motion.div
          initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="p-8 md:p-10 flex items-center justify-center overflow-y-auto"
        >
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="flex items-center gap-2 mb-5 md:hidden">
              <span className="text-2xl"></span>
              <span className="font-bold text-gray-900">Malus Studies</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-1">Create your account</h1>
            <p className="text-sm text-gray-500 mb-6">
              Already have one?{" "}
              <a href="/login" className="text-[#FF9D00] font-semibold hover:underline">Sign in</a>
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full name</label>
                <div className="relative">
                  <input name="fullName" type="text" required value={form.fullName} onChange={handleChange}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition placeholder:text-gray-400"/>
                  <User size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"/>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                <div className="relative">
                  <input name="email" type="email" required value={form.email} onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition placeholder:text-gray-400"/>
                  <Mail size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"/>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input name="password" type={showPwd ? "text" : "password"} required
                    value={form.password} onChange={handleChange} placeholder="Min. 8 characters"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition placeholder:text-gray-400"/>
                  <button type="button" onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600">
                    {showPwd ? <EyeOff size={15}/> : <Eye size={15}/>}
                  </button>
                </div>

                {/* Strength meter */}
                {form.password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1.5">
                      {[1,2,3,4].map((i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength.score ? strength.color : "bg-gray-100"}`}/>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
                      <Req met={form.password.length >= 8}         text="8+ characters"/>
                      <Req met={/[A-Z]/.test(form.password)}        text="Uppercase letter"/>
                      <Req met={/[0-9]/.test(form.password)}        text="Number"/>
                      <Req met={/[^A-Za-z0-9]/.test(form.password)} text="Special character"/>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm password</label>
                <div className="relative">
                  <input name="confirmPassword" type={showConfirm ? "text" : "password"} required
                    value={form.confirmPassword} onChange={handleChange} placeholder="Re-enter password"
                    className={`w-full px-4 py-3 pr-11 border rounded-xl text-sm focus:ring-2 outline-none transition placeholder:text-gray-400 ${
                      form.confirmPassword && form.password !== form.confirmPassword
                        ? "border-red-300 focus:ring-red-200"
                        : form.confirmPassword && form.password === form.confirmPassword
                        ? "border-green-300 focus:ring-green-200"
                        : "border-gray-200 focus:ring-[#FF9D00] focus:border-transparent"
                    }`}/>
                  <button type="button" onClick={() => setShowConfirm((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600">
                    {showConfirm ? <EyeOff size={15}/> : <Eye size={15}/>}
                  </button>
                  {form.confirmPassword && form.password === form.confirmPassword && (
                    <CheckCircle2 size={15} className="absolute right-9 top-1/2 -translate-y-1/2 text-green-500"/>
                  )}
                </div>
              </div>

              {/* Terms */}
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#FF9D00]"/>
                <span className="text-xs text-gray-600 leading-relaxed">
                  I agree to the{" "}
                  <a href="#" className="text-[#FF9D00] font-medium hover:underline">Terms of Service</a>
                  {" "}and{" "}
                  <a href="#" className="text-[#FF9D00] font-medium hover:underline">Privacy Policy</a>
                </span>
              </label>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="flex items-start gap-2.5 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                    <AlertCircle size={15} className="shrink-0 mt-0.5"/><span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#FF9D00] hover:bg-[#e88c00] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition shadow-md shadow-orange-200 hover:shadow-lg text-sm">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> Creating account…</>
                ) : (
                  <>Create Free Account <ArrowRight size={15}/></>
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </main>
  );
}