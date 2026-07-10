"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

export default function Card({
  children,
  className = "",
  hover = true,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={
        hover
          ? {
              y: -2,
              boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
            }
          : undefined
      }
      className={clsx(
        `
        bg-white/70
        backdrop-blur-xl
        rounded-2xl
        border border-black/5
        p-5
        shadow-[0_8px_30px_rgba(0,0,0,0.06)]
        transition-all
        `,
        className
      )}
    >
      {children}
    </motion.div>
  );
}