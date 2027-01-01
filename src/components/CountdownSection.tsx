"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";

interface CountdownProps {
  initialServerNowMs: number;
  eventStartMs: number;
  registrationCloseIso: string;
  eventDateDisplay: string;
  onStatusChange?: (isRegOpen: boolean, hasStarted: boolean) => void;
}

function splitDuration(ms: number) {
  const safe = Math.max(0, ms);
  const days = Math.floor(safe / (1000 * 60 * 60 * 24));
  const hours = Math.floor((safe / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((safe / (1000 * 60)) % 60);
  const seconds = Math.floor((safe / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function CountdownSection({
  initialServerNowMs,
  eventStartMs,
  registrationCloseIso,
  eventDateDisplay,
  onStatusChange,
}: CountdownProps) {
  // Compute authoritative offset between server clock and local browser monotonic reference
  const [serverOffset, setServerOffset] = useState<number>(
    () => initialServerNowMs - Date.now()
  );
  const [nowMs, setNowMs] = useState<number>(initialServerNowMs);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Refresh authoritative server time on mount so tampering with local clock cannot distort state
    fetch("/api/time", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.serverNowMs === "number") {
          setServerOffset(data.serverNowMs - Date.now());
          setNowMs(data.serverNowMs);
          onStatusChange?.(data.isRegistrationOpen, data.hasEventStarted);
        }
      })
      .catch(() => {
        // Keep initial SSR server offset
      });
  }, [onStatusChange]);

  useEffect(() => {
    const regCloseMs = Date.parse(registrationCloseIso);
    const id = window.setInterval(() => {
      const current = Date.now() + serverOffset;
      setNowMs(current);
      onStatusChange?.(current < regCloseMs, current >= eventStartMs);
    }, 1000);
    return () => window.clearInterval(id);
  }, [serverOffset, eventStartMs, registrationCloseIso, onStatusChange]);

  const remaining = eventStartMs - nowMs;
  const hasStarted = remaining <= 0;
  const { days, hours, minutes, seconds } = splitDuration(remaining);

  const units = [
    { label: "Days", value: mounted ? String(days).padStart(2, "0") : "--" },
    { label: "Hours", value: mounted ? String(hours).padStart(2, "0") : "--" },
    { label: "Minutes", value: mounted ? String(minutes).padStart(2, "0") : "--" },
    { label: "Seconds", value: mounted ? String(seconds).padStart(2, "0") : "--" },
  ];

  return (
    <section
      id="countdown"
      className="relative py-20 bg-gradient-to-b from-[#100B08] via-[#1c0c10] to-[#100B08] border-y border-[#D4AF37]/20 overflow-hidden"
    >
      <div className="absolute inset-0 bg-circuit-subtle opacity-30 pointer-events-none" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 font-royal text-[11px] tracking-[0.3em] uppercase text-[#D4AF37] mb-3">
          <Clock className="h-3.5 w-3.5" />
          Countdown to the Royal Conclave
        </div>
        <h2 className="font-royal text-2xl sm:text-3xl font-semibold tracking-[0.12em] uppercase text-[#F5E6C8]">
          {eventDateDisplay}
        </h2>
        <p className="mt-1.5 text-xs tracking-[0.2em] uppercase text-[#F5E6C8]/60">
          Timezone: Asia/Kolkata (IST) • Server-Verified Clock
        </p>

        {hasStarted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-10 mx-auto max-w-xl royal-card border-[#D4AF37]/60 px-8 py-10 rounded-[2px]"
          >
            <div className="inline-flex items-center gap-2 text-[#D4AF37] font-royal text-xs tracking-[0.3em] uppercase mb-2">
              <Sparkles className="h-4 w-4" />
              Live Now
            </div>
            <p className="font-royal text-3xl sm:text-4xl font-semibold text-royal-gold tracking-[0.14em]">
              LIVE — EVENT STARTED
            </p>
            <p className="mt-3 text-sm text-[#F5E6C8]/75">
              Welcome to AATHIRAI &apos;27. Visit the Royal Chronicles below for
              schedule and venue details.
            </p>
          </motion.div>
        ) : (
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {units.map((unit) => (
              <motion.div
                key={unit.label}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="royal-card relative py-7 px-4 rounded-[2px]"
              >
                <span className="absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#D4AF37]/50" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#D4AF37]/50" />
                <span className="absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#D4AF37]/50" />
                <span className="absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#D4AF37]/50" />

                <p className="font-royal text-4xl sm:text-5xl md:text-6xl font-semibold tabular-nums text-royal-gold leading-none">
                  {unit.value}
                </p>
                <p className="mt-3 font-royal text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#F5E6C8]/70">
                  {unit.label}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
