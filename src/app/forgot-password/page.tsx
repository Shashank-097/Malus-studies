"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState("");
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (err) { setError(err.message); return; }
    setSent(true);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00] p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full">

        <a href="/login" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition mb-6">
          <ArrowLeft size={14}/> Back to sign in
        </a>

        {!sent ? (
          <>
            <div className="w-14 h-14 rounded-2xl bg-yellow-100 flex items-center justify-center mb-5">
              <Mail size={24} className="text-yellow-600"/>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Forgot password?</h1>
            <p className="text-sm text-gray-500 mb-7">
              Enter your email and we'll send you a link to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
                <div className="relative">
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 pr-11 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#FF9D00] focus:border-transparent outline-none transition"/>
                  <Mail size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"/>
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 rounded-xl">
                    <AlertCircle size={14} className="shrink-0 mt-0.5"/>{error}
                  </motion.div>
                )}
              </AnimatePresence>

              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#FF9D00] hover:bg-[#e88c00] disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition text-sm">
                {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> Sending…</> : "Send reset link"}
              </button>
            </form>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 size={30} className="text-green-500"/>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
            <p className="text-sm text-gray-500 mb-1">We sent a password reset link to</p>
            <p className="text-sm font-semibold text-gray-700 mb-6">{email}</p>
            <p className="text-xs text-gray-400">Didn't receive it?{" "}
              <button onClick={() => setSent(false)} className="text-[#FF9D00] font-medium hover:underline">Try again</button>
            </p>
          </motion.div>
        )}
      </motion.div>
    </main>
  );
}