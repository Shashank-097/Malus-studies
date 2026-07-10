"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lottie from "lottie-react";
import Image from "next/image";
import { MessageCircle, Phone, Mail, X, Sparkles, Gift } from "lucide-react";
import LemonMascot from "../components/AnimatedLemonBook";

// ✅ Lottie Animations
import VideoIconAnimation from "../animations/VideoIconAnimation.json";
import GlobalBusiness from "../animations/Globalbusiness.json";
import NotesDocument from "../animations/NotesDocument.json";
import CustomisedReport from "../animations/CustomisedReport.json";
import HiringAnimation from "../animations/Hiring.json";

export default function HomePage() {
  const [helpOpen, setHelpOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [mounted, setMounted] = useState(false);

  // 🕒 Countdown Timer
  useEffect(() => {
    const targetTime = Date.now() + 24 * 60 * 60 * 1000;
    const timer = setInterval(() => {
      const diff = Math.max(0, targetTime - Date.now());
      setTimeLeft({
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const features = [
    {
      title: "Interactive Lessons",
      desc: "Engaging video lectures that simplify complex topics with visuals.",
      anim: VideoIconAnimation,
    },
    {
      title: "Global Learning Access",
      desc: "Learn anywhere, anytime — across devices and countries.",
      anim: GlobalBusiness,
    },
    {
      title: "Smart Notes & Quizzes",
      desc: "Structured notes and fun quizzes to strengthen understanding.",
      anim: NotesDocument,
    },
    {
      title: "Track Your Progress",
      desc: "Monitor your learning goals and achievements effortlessly.",
      anim: CustomisedReport,
    },
  ];

  const floatingIcons = [
    { src: "/book.png", x: "5%", y: "10%", d: 8 },
    { src: "/journal.png", x: "70%", y: "15%", d: 10 },
    { src: "/global-education.png", x: "85%", y: "60%", d: 12 },
    { src: "/file-and-pencil.png", x: "15%", y: "70%", d: 14 },
    { src: "/website.png", x: "45%", y: "80%", d: 16 },
  ];

  return (
    <div id="home" className="overflow-hidden relative">
      {/* 🌅 HERO SECTION */}
      <section className="relative min-h-screen flex flex-col md:flex-row items-center justify-center text-center md:text-left bg-gradient-to-br from-yellow-50 via-white to-yellow-100 px-6 md:px-16 pt-20 overflow-hidden">
        {/* Background Glow */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-yellow-200 via-transparent to-yellow-100 opacity-40 blur-3xl"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating Icons */}
        {floatingIcons.map((item, i) => (
          <motion.div
            key={i}
            className="absolute w-24 md:w-32 opacity-40"
            style={{ left: item.x, top: item.y }}
            animate={{
              y: [0, 15, -10, 0],
              x: [0, -10, 10, 0],
              rotate: [0, 5, -5, 0],
            }}
            transition={{ repeat: Infinity, duration: item.d, ease: "easeInOut" }}
          >
            <Image src={item.src} alt="floating-icon" width={120} height={120} />
          </motion.div>
        ))}

        {/* 🍋 Static Mascot */}
        <motion.div
          className="relative z-20 mb-10 md:mb-0 md:mr-12"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <LemonMascot />
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="z-20 max-w-xl"
        >
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight">
            Start learning with{" "}
            <span className="text-yellow-600">Malus Studies</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-700">
            Learn school & engineering subjects with interactive videos,
            notes, quizzes, and more — all in one engaging platform.
          </p>

          <motion.a
            href="/register"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="inline-block mt-8 px-8 py-3 bg-yellow-500 text-white text-lg font-semibold rounded-full shadow-lg"
          >
            Get Started
          </motion.a>
        </motion.div>
      </section>

      {/* 💡 WHY CHOOSE LEMON STUDIES */}
      <section
        id="features"
        className="relative bg-[#fffbea] py-24 px-6 md:px-16 text-center overflow-hidden"
      >
        <h2 className="text-4xl font-extrabold text-gray-900 mb-14">
          Why Choose <span className="text-yellow-500">Malus Studies?</span>
        </h2>

        {/* Cards (no re-trigger, no flicker) */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 relative z-10">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.2, duration: 0.8, ease: "easeOut" }}
              whileHover={{
                scale: 1.05,
                boxShadow:
                  "0 20px 40px rgba(255, 200, 0, 0.3), 0 0 30px rgba(255, 220, 100, 0.2)",
              }}
              className="bg-gradient-to-br from-white via-yellow-50 to-yellow-100 rounded-3xl shadow-lg hover:shadow-2xl transition-all p-8 border border-yellow-200 flex flex-col items-center"
            >
              <Lottie animationData={feature.anim} loop autoplay className="w-32 h-32 mb-6" />
              <h3 className="text-xl font-semibold text-yellow-600 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-700 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 🧑‍🏫 WE’RE HIRING SECTION */}
      <section
        id="hiring"
        className="relative bg-gradient-to-br from-yellow-50 via-amber-50 to-white py-24 px-6 md:px-16"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Text Side */}
          <motion.div
            initial={{ opacity: 0, x: -80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-left"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              We’re Hiring Passionate Teachers!
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              Join Malus Studies and become part of our mission to make learning
              engaging and accessible for every student. Share your expertise,
              teach with creativity, and inspire the next generation of learners.
            </p>
            <motion.a
              href="/hiring"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block px-10 py-4 bg-[#FF9D00] hover:bg-[#FFB733] text-white text-lg font-semibold rounded-full shadow-lg transition-all"
            >
              Apply Now
            </motion.a>
          </motion.div>

          {/* Animation Side */}
          <motion.div
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center"
          >
            <Lottie animationData={HiringAnimation} loop autoplay className="w-[400px] h-[400px]" />
          </motion.div>
        </div>
      </section>

      {/* 🧠 ABOUT SECTION */}
      <section
        id="aboutpage"
        className="relative bg-gradient-to-br from-yellow-50 via-amber-50 to-white py-24 px-6 md:px-16"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-left"
          >
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              About <span className="text-yellow-500">Malus Studies</span>
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              A unified learning platform delivering video lectures, notes, quizzes,
              and resources across all school and engineering subjects — making learning
              simple, smart, and enjoyable.
            </p>
            <motion.a
              href="/about"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.96 }}
              className="inline-block px-10 py-4 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-full shadow-md"
            >
              Learn More
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center"
          >
            <Image
              src="/about-illustration.svg"
              alt="About Lemon Studies"
              width={500}
              height={400}
              className="rounded-xl shadow-xl hover:scale-105 transition-transform duration-500"
            />
          </motion.div>
        </div>
      </section>

      {/* 💎 OFFER COUNTDOWN */}
      <OfferCountdown timeLeft={timeLeft} />

      {/* 🆘 Floating Help */}
      <FloatingHelp helpOpen={helpOpen} setHelpOpen={setHelpOpen} />
    </div>
  );
}

/* ⏰ Countdown Block */
function CountdownBlock({ label, value }: { label: string; value: number }) {
  return (
    <motion.div
      className="flex flex-col items-center bg-gray-800 px-5 py-3 rounded-xl shadow-inner border border-yellow-500/20"
      whileHover={{ scale: 1.1 }}
    >
      <span className="text-5xl font-extrabold text-yellow-400">
        {value.toString().padStart(2, "0")}
      </span>
      <span className="text-sm text-gray-400 uppercase">{label}</span>
    </motion.div>
  );
}

/* 💎 OFFER COUNTDOWN SECTION */
function OfferCountdown({ timeLeft }: { timeLeft: any }) {
  return (
    <section className="relative overflow-hidden py-20 px-6 bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white rounded-3xl shadow-2xl mt-16 mx-auto max-w-7xl border border-yellow-500/20 text-center">
      <div className="relative z-10 space-y-6">
        <div className="flex justify-center items-center gap-3">
          <Sparkles className="w-7 h-7 text-yellow-400 animate-pulse" />
          <p className="uppercase tracking-[0.2em] text-yellow-400 font-semibold">
            Limited Time Offer
          </p>
          <Sparkles className="w-7 h-7 text-yellow-400 animate-pulse" />
        </div>

        <h2 className="text-4xl md:text-5xl font-extrabold text-white">
          Get Our{" "}
          <span className="text-yellow-400 drop-shadow-[0_0_12px_rgba(255,215,0,0.8)]">
            ₹17,999
          </span>{" "}
          Premium Plan Worth One Year  —{" "}
          <span className="text-yellow-300 italic font-semibold">FREE</span> for
          New Users!
        </h2>

        {/* Countdown */}
        <div className="flex justify-center gap-6 text-yellow-400 text-3xl font-bold mt-4">
          <CountdownBlock label="Hrs" value={timeLeft.hours} />
          <CountdownBlock label="Min" value={timeLeft.minutes} />
          <CountdownBlock label="Sec" value={timeLeft.seconds} />
        </div>

        <motion.a
          href="/register"
          whileHover={{
            scale: 1.08,
            boxShadow: "0 0 20px rgba(255,215,0,0.8)",
            textShadow: "0 0 15px rgba(255,215,0,0.9)",
          }}
          whileTap={{ scale: 0.95 }}
          className="inline-flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-black px-10 py-4 rounded-full font-bold text-lg shadow-lg mt-8"
        >
          <Gift className="w-6 h-6" />
          Enroll Now
        </motion.a>
      </div>
    </section>
  );
}

/* 💬 Floating Help Widget */
function FloatingHelp({
  helpOpen,
  setHelpOpen,
}: {
  helpOpen: boolean;
  setHelpOpen: (v: boolean) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <motion.button
        onClick={() => setHelpOpen(!helpOpen)}
        whileHover={{ scale: 1.1 }}
        className="bg-yellow-500 hover:bg-yellow-600 text-white p-4 rounded-full shadow-xl"
      >
        {helpOpen ? <X size={26} /> : <MessageCircle size={26} />}
      </motion.button>

      <AnimatePresence>
        {helpOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-16 right-0 bg-white rounded-2xl shadow-2xl border border-yellow-100 p-4 w-56 space-y-3"
          >
            <a
              href="tel:+911234567890"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-yellow-50 text-gray-800 transition"
            >
              <Phone className="text-yellow-500" size={20} />
              Call Us
            </a>
            <a
              href="https://wa.me/911234567890"
              target="_blank"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-yellow-50 text-gray-800 transition"
            >
              <MessageCircle className="text-green-500" size={20} />
              WhatsApp
            </a>
            <a
              href="mailto:support@lemonstudies.com"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-yellow-50 text-gray-800 transition"
            >
              <Mail className="text-blue-500" size={20} />
              Email
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
