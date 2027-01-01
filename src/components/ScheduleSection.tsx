"use client";

import { motion } from "framer-motion";
import { Clock, MapPin } from "lucide-react";
import type { ScheduleItem } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

export default function ScheduleSection({
  schedule,
}: {
  schedule: ScheduleItem[];
}) {
  return (
    <section
      id="schedule"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-[#100B08] via-[#1a0c10] to-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Order of the Day • February 1, 2027"
          title="THE ROYAL CHRONICLES"
          tamilSubtitle="நிகழ்வு நிரல்"
          description="A chronological overview of the symposium day. Timings shown below are editable placeholders until finalized in the Admin Dashboard."
        />

        <div className="relative">
          {/* Vertical royal spine */}
          <div
            className="absolute left-4 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#D4AF37]/50 to-transparent"
            aria-hidden="true"
          />

          <div className="space-y-8 sm:space-y-10">
            {schedule.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.04 }}
                  className={`relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10 items-start`}
                >
                  {/* Gold Node */}
                  <span
                    className="absolute left-4 md:left-1/2 -translate-x-1/2 top-5 h-3.5 w-3.5 rotate-45 bg-[#100B08] border-2 border-[#D4AF37] z-10"
                    aria-hidden="true"
                  />

                  {/* Spacer / Content positioning */}
                  <div
                    className={`pl-12 md:pl-0 ${
                      isLeft
                        ? "md:col-start-1 md:text-right md:pr-6"
                        : "md:col-start-2 md:pl-6"
                    }`}
                  >
                    <div className="royal-card p-5 sm:p-6 rounded-[2px] inline-block w-full text-left">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1.5 font-royal text-[11px] tracking-[0.16em] uppercase text-[#D4AF37]">
                          <Clock className="h-3.5 w-3.5" />
                          {item.timeLabel}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] tracking-[0.16em] uppercase border border-[#D4AF37]/30 bg-[#4A1018]/40 text-[#F5E6C8]/80">
                          {item.phase}
                        </span>
                      </div>
                      <h3 className="font-royal text-lg font-semibold text-[#F5E6C8]">
                        {item.title}
                      </h3>
                      {item.description ? (
                        <p className="mt-2 text-sm text-[#F5E6C8]/75 leading-relaxed">
                          {item.description}
                        </p>
                      ) : null}
                      {item.venue ? (
                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#D4AF37]/80">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.venue}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
