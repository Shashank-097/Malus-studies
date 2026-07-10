"use client";
import { motion, useAnimation } from "framer-motion";
import { useState, useEffect } from "react";

export default function MrLemonMascot() {
  const controls = useAnimation();
  const [hovered, setHovered] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const fullText = "Hi!  I'm Mr. Lemon🍋\nJoin Malus Studies and elevate your learning!";

  // 🧠 Typing effect logic
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (hovered) {
      setDisplayedText("");
      let index = 0;
      const type = () => {
        if (index < fullText.length) {
          setDisplayedText(fullText.slice(0, index + 1));
          index++;
          timeout = setTimeout(type, 40); // typing speed
        }
      };
      type();
    } else {
      setDisplayedText("");
    }
    return () => clearTimeout(timeout);
  }, [hovered]);

  return (
    <div className="relative w-72 h-[28rem] flex flex-col items-center justify-center">
      {/* 💬 Speech Bubble */}
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.9 }}
        animate={
          hovered
            ? { opacity: 1, y: -25, scale: 1 }
            : { opacity: 0, y: 10, scale: 0.9 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="absolute -top-10 flex flex-col items-center"
      >
        <div className="relative bg-white border-2 border-yellow-400 rounded-2xl shadow-md px-4 py-2 text-yellow-700 font-semibold text-[0.9rem] text-center whitespace-pre-line leading-tight">
          {displayedText || ""}
          {/* 🟡 Tail */}
          <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[10px] border-l-transparent border-r-transparent border-t-yellow-400"></div>
        </div>
      </motion.div>

      {/* 🟡 Mr. Lemon Mascot */}
      <motion.div
        className="w-72 h-96 flex items-center justify-center"
        onHoverStart={() => {
          setHovered(true);
          controls.start({
            y: [0, -8, 0],
            transition: { duration: 1.8, repeat: Infinity, ease: "easeInOut" },
          });
        }}
        onHoverEnd={() => {
          setHovered(false);
          controls.stop();
          controls.start({ y: 0 });
        }}
      >
        <motion.svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 300 400"
          className="w-full h-full"
          animate={controls}
        >
          {/* 🪑 Chair */}
          <rect x="70" y="250" width="160" height="20" fill="#8B4513" rx="4" />
          <rect x="90" y="180" width="20" height="70" fill="#A0522D" />
          <rect x="190" y="180" width="20" height="70" fill="#A0522D" />

          {/* 🍋 Lemon Body */}
          <motion.circle
            cx="150"
            cy="120"
            r="60"
            fill="#facc15"
            stroke="#eab308"
            strokeWidth="5"
            animate={{ scale: hovered ? [1, 1.03, 1] : 1 }}
            transition={{ duration: 1, repeat: Infinity }}
          />

          {/* 🌿 Leaf */}
          <motion.ellipse
            cx="120"
            cy="65"
            rx="25"
            ry="12"
            fill="#22c55e"
            stroke="#15803d"
            strokeWidth="3"
            animate={{ rotate: hovered ? [0, -8, 8, 0] : 0 }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* 👀 Eyes (looking down at the book) */}
          <motion.ellipse
            cx="137"
            cy="115"
            rx="6"
            ry="5"
            fill="#1f2937"
            animate={{ ry: [5, 0, 5] }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 3,
            }}
          />
          <motion.ellipse
            cx="163"
            cy="115"
            rx="6"
            ry="5"
            fill="#1f2937"
            animate={{ ry: [5, 0, 5] }}
            transition={{
              duration: 0.3,
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 3,
            }}
          />

          {/* 📖 White Book */}
          <g filter="url(#shadow)">
            <rect x="105" y="120" width="90" height="70" rx="8" fill="#ffffff" />
            <rect x="150" y="120" width="45" height="70" rx="8" fill="#f3f4f6" />
            <line x1="150" y1="120" x2="150" y2="190" stroke="#e5e7eb" strokeWidth="2" />
          </g>

          {/* ✋ Arms */}
          <motion.path
            d="M110 140 Q90 170 110 190"
            stroke="#facc15"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            animate={hovered ? { rotate: [0, -8, 8, -8, 0] } : { rotate: 0 }}
            transition={{ duration: 1.5, repeat: hovered ? Infinity : 0 }}
            style={{ transformOrigin: "110px 150px", transformBox: "fill-box" }}
          />
          <motion.path
            d="M190 140 Q210 170 190 190"
            stroke="#facc15"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
            animate={hovered ? { rotate: [0, 8, -8, 8, 0] } : { rotate: 0 }}
            transition={{ duration: 1.5, repeat: hovered ? Infinity : 0 }}
            style={{ transformOrigin: "190px 150px", transformBox: "fill-box" }}
          />

          {/* 🦵 Legs */}
          <line
            x1="135"
            y1="230"
            x2="120"
            y2="270"
            stroke="#facc15"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <line
            x1="165"
            y1="230"
            x2="180"
            y2="270"
            stroke="#facc15"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* 🌟 Shadow */}
          <defs>
            <filter id="shadow" x="0" y="0" width="200%" height="200%">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="3"
                floodColor="#d1d5db"
                floodOpacity="0.5"
              />
            </filter>
          </defs>
        </motion.svg>
      </motion.div>
    </div>
  );
}
