"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function RoyalLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="royal-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#100B08]"
          aria-live="polite"
          aria-label="Loading AATHIRAI '27"
        >
          <motion.img
            src="/images/royal-emblem.jpg"
            alt="AATHIRAI '27 Royal Emblem"
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="h-24 w-24 rounded-full object-cover border border-[#D4AF37]/40 mix-blend-lighten"
          />
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.35 }}
            className="mt-5 font-tamil text-2xl font-semibold text-[#D4AF37] tracking-wide"
          >
            ஆதிரை ’27
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.22, duration: 0.35 }}
            className="mt-1 font-royal text-[10px] tracking-[0.34em] uppercase text-[#F5E6C8]/65"
          >
            The Beginning of Brilliance
          </motion.p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
