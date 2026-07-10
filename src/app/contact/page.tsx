"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import Lottie from "lottie-react";
import Contactanimation from "../../animations/contact.json";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Contact form:", form);
    alert("Dummy contact submitted — connect EmailJS or your API later.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FFCF71] to-[#FF9D00] p-6">
      <div className="w-full max-w-5xl bg-white/95 rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">
        {/* Left: Form */}
        <motion.div
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="p-8 md:p-12 flex items-center justify-center"
        >
          <div className="w-full max-w-lg">
            <h1 className="text-3xl font-bold text-black mb-2">Let’s talk</h1>
            <p className="text-sm text-gray-700 mb-6">
              Have a project or question? Send a message and we’ll reply soon.
            </p>

            <div className="grid gap-6 md:grid-cols-1 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#FFCF71]/60">
                  <Mail />
                </div>
                <div>
                  <p className="text-sm text-black font-semibold">Email</p>
                  <p className="text-xs text-gray-600">info@example.com</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#FFCF71]/60">
                  <Phone />
                </div>
                <div>
                  <p className="text-sm text-black font-semibold">Phone</p>
                  <p className="text-xs text-gray-600">+1 (555) 123-4567</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#FFCF71]/60">
                  <MapPin />
                </div>
                <div>
                  <p className="text-sm text-black font-semibold">Address</p>
                  <p className="text-xs text-gray-600">123 Main St, Your City</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF9D00] outline-none text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF9D00] outline-none text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-1">
                  Message
                </label>
                <textarea
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF9D00] outline-none text-black"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#FF9D00] hover:bg-[#ffb733] text-white font-semibold py-3 rounded-xl transition"
              >
                <Send size={16} /> Send message
              </button>
            </form>
          </div>
        </motion.div>

        {/* Right: Lottie Animation Section */}
        <motion.div
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="hidden md:flex flex-col items-center justify-center p-12 bg-gradient-to-tr from-[#FF9D00]/90 to-[#FFCF71]/80"
        >
          <div className="w-72 h-72">
            <Lottie animationData={Contactanimation} loop={true} />
          </div>
          <h2 className="mt-6 text-2xl font-bold text-black">Get in touch</h2>
          <p className="mt-2 text-sm text-black/70 max-w-xs text-center">
            We’d love to hear about your project — tell us a little bit and we’ll get back to you.
          </p>
        </motion.div>
      </div>
    </main>
  );
}
