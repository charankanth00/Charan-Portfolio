"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Preloader() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("INITIALIZING CORE...");

  useEffect(() => {
    // Quick, buttery-smooth simulated progress sequence
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setLoading(false), 250);
          return 100;
        }

        const next = prev + Math.floor(Math.random() * 8) + 4;
        const capped = next > 100 ? 100 : next;

        if (capped > 70) {
          setStatusText("SYSTEM READY • WELCOME");
        } else if (capped > 35) {
          setStatusText("LOADING MODULES & ASSETS...");
        }

        return capped;
      });
    }, 45);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#0a0f1d] text-white overflow-hidden select-none pointer-events-auto"
          initial={{ opacity: 1, y: 0 }}
          exit={{
            y: "-100%",
            transition: {
              duration: 0.8,
              ease: [0.76, 0, 0.24, 1], // Quintic ease for dramatic cinematic wipe
            },
          }}
        >
          {/* Ambient background glows */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-600/20 blur-[120px]" />
            <div className="absolute top-1/3 left-1/3 w-64 h-64 rounded-full bg-cyan-500/15 blur-[100px]" />
          </div>

          <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6 text-center">
            {/* Developer Monogram / Icon with pulse */}
            <motion.div
              className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-[2px] shadow-2xl shadow-blue-500/30"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <div className="w-full h-full bg-[#0a0f1d] rounded-2xl flex items-center justify-center text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                GC
              </div>
            </motion.div>

            {/* Name & Subtitle */}
            <motion.h1
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mb-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              Guru Charan Kanth
            </motion.h1>
            <motion.p
              className="text-xs uppercase tracking-widest text-slate-400 font-medium mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              Portfolio Experience
            </motion.p>

            {/* Progress Bar Container */}
            <div className="w-full h-1.5 bg-slate-800/80 rounded-full overflow-hidden mb-3 border border-slate-700/50 p-[1px]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 shadow-md shadow-blue-500/50"
                style={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.1 }}
              />
            </div>

            {/* Numerical Percentage & Status Text */}
            <div className="flex items-center justify-between w-full text-xs font-mono text-slate-400">
              <span className="text-slate-300 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {statusText}
              </span>
              <span className="font-bold text-blue-400 tabular-nums">
                {String(progress).padStart(2, "0")}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
