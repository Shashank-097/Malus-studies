"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  useInView,
} from "framer-motion";
import { useEffect, useRef } from "react";
import Lottie from "lottie-react";
import missionAnimation from "../../animations/misson.json";
import storyAnimation from "../../animations/story.json";
import { Users, Video, FileText, BookOpen, Trophy } from "lucide-react";

export default function AboutPage() {
  const stats = [
    { label: "Enrolled Students", value: 1200, icon: Users },
    { label: "Courses Available", value: 150, icon: BookOpen },
    { label: "Lecture Videos", value: 1800, icon: Video },
    { label: "Notes Uploaded", value: 950, icon: FileText },
    { label: "Quizzes & Tests", value: 120, icon: Trophy },
  ];

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-yellow-50 via-white to-yellow-100 py-20 px-6 md:px-16 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-24 relative z-10">
        {/* 🟡 Intro Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid md:grid-cols-2 gap-12 items-center"
        >
          <div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              About <span className="text-yellow-500">Malus Studies</span>
            </h1>
            <p className="text-lg text-gray-700 leading-relaxed">
              A unified learning platform delivering video lectures, notes, quizzes,
              and resources across all school and engineering subjects — making learning
              simple, smart, and enjoyable.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="flex justify-center"
          >
            <img
              src="/about-illustration.svg"
              alt="About Lemon Studies"
              className="w-[480px] h-auto rounded-xl shadow-lg"
            />
          </motion.div>
        </motion.div>

        {/* 🌟 Floating Background Orbs */}
        <motion.div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <motion.div
            className="absolute top-1/2 left-1/3 w-96 h-96 rounded-full bg-yellow-300/30 blur-3xl"
            animate={{ x: [0, 100, -100, 0], y: [0, -50, 50, 0] }}
            transition={{ repeat: Infinity, duration: 20, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-orange-200/30 blur-3xl"
            animate={{ x: [0, -80, 80, 0], y: [0, 40, -40, 0] }}
            transition={{ repeat: Infinity, duration: 25, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-1/4 left-1/4 w-72 h-72 rounded-full bg-amber-100/40 blur-2xl"
            animate={{ x: [0, 60, -60, 0], y: [0, -60, 60, 0] }}
            transition={{ repeat: Infinity, duration: 22, ease: "easeInOut" }}
          />
        </motion.div>

        {/* 🔢 Animated Counters */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          viewport={{ once: true }}
          className="relative bg-white rounded-3xl shadow-xl border border-yellow-100 p-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-8 text-center backdrop-blur-md bg-opacity-90"
        >
          {stats.map((stat, i) => (
            <AnimatedCounter key={stat.label} stat={stat} delay={i * 0.2} />
          ))}
        </motion.div>
      </div>

      {/* 🌊 Animated Wave Divider */}
      <motion.div
        className="absolute left-0 right-0 bottom-[-1px]"
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 320"
          className="w-full"
          preserveAspectRatio="none"
        >
          <path
            fill="#fff7d6"
            fillOpacity="1"
            d="M0,256L80,245.3C160,235,320,213,480,208C640,203,800,213,960,197.3C1120,181,1280,139,1360,117.3L1440,96V320H0Z"
          ></path>
        </svg>
      </motion.div>

      {/* 🧭 Mission Section with Lottie */}
      <div className="relative z-10 mt-16 bg-[#fff7d6] py-24 px-6 md:px-16 rounded-t-[3rem] shadow-inner">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center"
        >
          <div className="order-2 md:order-1 flex justify-center">
            <Lottie
              animationData={missionAnimation}
              loop
              autoplay
              className="w-[450px] h-[450px]"
            />
          </div>
          <div className="order-1 md:order-2">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-lg text-gray-700 leading-relaxed">
              To simplify and democratize education by providing accessible, high-quality learning resources
              for every student — whether in school or pursuing engineering. We bridge the gap between traditional
              learning and modern digital experiences.
            </p>
          </div>
        </motion.div>
      </div>

      {/* 🧡 Story Section with Lottie */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="max-w-7xl mx-auto mt-20 grid md:grid-cols-2 gap-12 items-center"
      >
        <div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Story</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Malus Studies was created by passionate educators and developers who saw a need for a single,
            organized platform where students could learn efficiently. We started with a small idea — 
            to make learning visually engaging and accessible — and grew into a platform connecting thousands
            of learners every day.
          </p>
        </div>
        <div className="flex justify-center">
          <Lottie
            animationData={storyAnimation}
            loop
            autoplay
            className="w-[450px] h-[450px]"
          />
        </div>
      </motion.div>

      {/* ✨ CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mt-24 mb-10"
      >
        <a
          href="/courses"
          className="inline-block bg-yellow-500 text-white px-10 py-4 rounded-full text-lg font-semibold shadow-lg hover:bg-yellow-600 transition transform hover:scale-105"
        >
          Start Learning Today
        </a>
      </motion.div>
    </section>
  );
}

/* -------------------------
   Animated Counter Component
-------------------------- */
function AnimatedCounter({
  stat,
  delay = 0,
}: {
  stat: { label: string; value: number; icon: any };
  delay?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.floor(latest));

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, stat.value, {
        duration: 2.2,
        delay,
        ease: "easeOut",
        type: "spring",
        stiffness: 180,
        damping: 20,
      });
      return controls.stop;
    }
  }, [isInView, stat.value, delay]);

  return (
    <motion.div
      ref={ref}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.97 }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      viewport={{ once: true }}
      className="space-y-3 transform transition-all"
    >
      <motion.div
        animate={{
          scale: [1, 1.15, 1],
          rotate: [0, 5, -5, 0],
        }}
        transition={{
          repeat: Infinity,
          repeatType: "reverse",
          duration: 4 + Math.random() * 2,
        }}
        className="flex justify-center"
      >
        <stat.icon className="w-10 h-10 text-yellow-500 drop-shadow-lg" />
      </motion.div>

      <motion.h3
        className="text-4xl font-extrabold text-gray-900"
        animate={isInView ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.8, ease: "easeOut", delay }}
      >
        <motion.span
          style={{
            textShadow: "0 0 15px rgba(255, 213, 0, 0.6)",
            display: "inline-block",
          }}
        >
          {rounded}
        </motion.span>
        +
      </motion.h3>

      <p className="text-gray-600 font-medium">{stat.label}</p>
    </motion.div>
  );
}
