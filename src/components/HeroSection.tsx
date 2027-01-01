"use client";

import { motion } from "framer-motion";
import { ArrowDown, Calendar, ShieldCheck } from "lucide-react";
import GoldParticles from "./GoldParticles";

export default function HeroSection({
  eventDateDisplay,
  isRegistrationOpen,
}: {
  eventDateDisplay: string;
  isRegistrationOpen: boolean;
}) {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden bg-[#100B08] pt-20 pb-16"
    >
      {/* Background Artwork */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-palace.jpg"
          alt="Imperial Chola inspired royal temple palace at twilight"
          className="h-full w-full object-cover object-center opacity-55 scale-[1.02]"
        />
        {/* Deep obsidian & maroon cinematic scrims for razor-sharp contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#100B08]/85 via-[#100B08]/55 to-[#100B08]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#100B08]/75 via-transparent to-[#100B08]/75" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(74,16,24,0.28),transparent_58%)]" />
      </div>

      {/* Subtle architectural grid & floating gold motes */}
      <div className="absolute inset-0 bg-circuit-subtle opacity-45 pointer-events-none" />
      <GoldParticles count={16} />

      {/* Ornamental outer hairline frame */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-7 border border-[#D4AF37]/15 hidden sm:block"
        aria-hidden="true"
      >
        <span className="absolute -top-px -left-px h-5 w-5 border-t border-l border-[#D4AF37]/60" />
        <span className="absolute -top-px -right-px h-5 w-5 border-t border-r border-[#D4AF37]/60" />
        <span className="absolute -bottom-px -left-px h-5 w-5 border-b border-l border-[#D4AF37]/60" />
        <span className="absolute -bottom-px -right-px h-5 w-5 border-b border-r border-[#D4AF37]/60" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 text-center flex flex-col items-center">
        {/* Royal Crest */}
        <motion.div
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-5 sm:mb-6"
        >
          <div className="relative inline-flex items-center justify-center p-1.5 rounded-full border border-[#D4AF37]/35 bg-[#100B08]/60">
            <img
              src="/images/royal-emblem.jpg"
              alt="AATHIRAI '27 Golden Royal Crown Emblem"
              className="h-20 w-20 sm:h-28 sm:w-28 rounded-full object-cover mix-blend-lighten"
            />
          </div>
        </motion.div>

        {/* Heritage Tag */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="font-royal text-[10px] sm:text-xs tracking-[0.34em] uppercase text-[#D4AF37] mb-3"
        >
          Inspired by Tamil Heritage • Driven by Tomorrow
        </motion.p>

        {/* Primary Tamil Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-tamil text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-bold text-royal-gold leading-[1.12] tracking-wide"
        >
          ஆதிரை ’27
        </motion.h1>

        {/* English Title */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28 }}
          className="mt-2 font-royal text-2xl sm:text-3xl md:text-4xl font-semibold tracking-[0.32em] text-[#F5E6C8] pl-[0.32em]"
        >
          AATHIRAI
        </motion.p>

        {/* Taglines */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="mt-5 space-y-1.5"
        >
          <p className="font-royal text-xs sm:text-sm md:text-base tracking-[0.26em] uppercase text-[#D4AF37]">
            The Beginning of Brilliance
          </p>
          <p className="text-[11px] sm:text-xs tracking-[0.28em] uppercase text-[#F5E6C8]/75">
            Ancient Wisdom. Modern Innovation.
          </p>
        </motion.div>

        {/* Date & Status Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.44 }}
          className="mt-7 inline-flex flex-wrap items-center justify-center gap-4 border border-[#D4AF37]/30 bg-[#100B08]/75 backdrop-blur-sm px-5 py-2.5 text-xs text-[#F5E6C8]"
        >
          <span className="inline-flex items-center gap-2 font-royal tracking-[0.14em] uppercase">
            <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
            {eventDateDisplay}
          </span>
          <span className="h-3.5 w-px bg-[#D4AF37]/30 hidden sm:inline-block" />
          <span className="inline-flex items-center gap-1.5 tracking-wide text-[#D4AF37]">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isRegistrationOpen ? "Registration Open" : "Registration Closed"}
          </span>
        </motion.div>

        {/* Primary Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.52 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
        >
          <a
            href="#events"
            className="royal-btn-secondary w-full sm:w-auto px-8 py-3.5 font-royal text-xs font-medium tracking-[0.24em] uppercase rounded-[2px]"
          >
            Explore Events
          </a>
          <a
            href="#register"
            className="royal-btn-primary w-full sm:w-auto px-8 py-3.5 font-royal text-xs font-semibold tracking-[0.24em] uppercase rounded-[2px]"
          >
            {isRegistrationOpen ? "Register Now" : "View Registration Status"}
          </a>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#countdown"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-[#D4AF37]/75 hover:text-[#D4AF37] transition-colors"
        aria-label="Scroll to countdown"
      >
        <span className="font-royal text-[9px] tracking-[0.32em] uppercase">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4" />
        </motion.span>
      </motion.a>
    </section>
  );
}
