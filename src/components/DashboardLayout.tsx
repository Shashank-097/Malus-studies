"use client";

import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({
  children,
  rightPanel,
}: {
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#FFFBE6] via-[#F7FCE9] to-[#ECFDF3] text-gray-900">
      
      {/* Sidebar */}
      <div className="bg-white/70 backdrop-blur-xl border-r border-black/5 shadow-[4px_0_30px_rgba(0,0,0,0.04)]">
        <Sidebar />
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        
        {/* Topbar */}
        <div className="bg-white/70 backdrop-blur-xl border-b border-black/5">
          <Topbar />
        </div>

        {/* Content Wrapper */}
        <div className="flex flex-1 gap-6 px-6 py-6 overflow-hidden">
          
          {/* Main Content */}
          <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="
              flex-1
              rounded-2xl
              bg-white/70
              backdrop-blur-xl
              shadow-[0_8px_30px_rgba(0,0,0,0.06)]
              border border-black/5
              p-6
              overflow-y-auto
            "
          >
            {children}
          </motion.main>

          {/* Right Panel */}
          {rightPanel && (
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="
                hidden xl:flex
                w-[320px]
                flex-col
                gap-5
                rounded-2xl
                bg-white/70
                backdrop-blur-xl
                shadow-[0_10px_40px_rgba(0,0,0,0.06)]
                border border-black/5
                p-5
                overflow-y-auto
              "
            >
              {rightPanel}
            </motion.aside>
          )}
        </div>
      </div>
    </div>
  );
}
