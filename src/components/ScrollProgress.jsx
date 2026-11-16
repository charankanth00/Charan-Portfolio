"use client";
import { motion, useScroll } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-400 z-[9999] pointer-events-none"
      style={{
        scaleX: scrollYProgress,
        transformOrigin: "0%",
        boxShadow: "0 0 12px rgba(99, 102, 241, 0.6)",
      }}
    />
  );
}
