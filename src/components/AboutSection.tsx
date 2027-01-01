"use client";

import { motion } from "framer-motion";
import { Compass, Cpu, Landmark } from "lucide-react";
import { SectionHeading } from "./RoyalDivider";

const PILLARS = [
  {
    icon: Landmark,
    title: "Chola Grandeur",
    text: "Rooted in the architectural mastery, discipline, and cultural legacy of the Rajaraja Chola era.",
  },
  {
    icon: Cpu,
    title: "Modern Innovation",
    text: "Bridging timeless Tamil analytical wisdom with engineering, computing, and emerging technologies.",
  },
  {
    icon: Compass,
    title: "Student Arena",
    text: "A stage for builders, thinkers, and creators across institutions to compete, learn, and lead.",
  },
];

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 bg-[#100B08] border-t border-[#D4AF37]/15 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Imagery */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Decorative offset frame */}
              <div
                className="hidden sm:block absolute -inset-3 translate-x-2 translate-y-2 border border-[#D4AF37]/30 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative overflow-hidden border border-[#D4AF37]/35 bg-[#1a110d]">
                <img
                  src="/images/chola-pillars.jpg"
                  alt="Ancient carved Chola granite temple pillars bathed in warm golden light"
                  className="w-full aspect-[3/4] object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100B08]/90 via-transparent to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-6">
                  <p className="font-tamil text-lg text-[#D4AF37]">
                    பழந்தமிழ் மரபு • புதுயுகத் தொழில்நுட்பம்
                  </p>
                  <p className="font-royal text-[10px] tracking-[0.26em] uppercase text-[#F5E6C8]/75 mt-1">
                    Heritage Concept Artwork
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <SectionHeading
              eyebrow="About the Symposium"
              title="THE LEGACY OF AATHIRAI"
              tamilSubtitle="ஆதிரையின் மரபு"
              align="left"
            />

            <div className="space-y-5 text-base sm:text-lg text-[#F5E6C8]/85 leading-relaxed">
              <p>
                <strong className="font-semibold text-[#D4AF37]">
                  AATHIRAI &apos;27
                </strong>{" "}
                is a celebration of knowledge, creativity, technology and
                innovation inspired by the glorious heritage of Tamil
                civilization.
              </p>
              <p>
                Drawing inspiration from the architectural brilliance,
                leadership and achievements of the Chola dynasty, AATHIRAI
                represents the spirit of a new generation that transforms ideas
                into innovation.
              </p>
              <p>
                From ancient wisdom to modern technology, AATHIRAI creates a
                platform for students to showcase their technical knowledge,
                creativity and problem-solving abilities.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="royal-card p-5 rounded-[2px] flex flex-col gap-2.5"
                  >
                    <Icon className="h-5 w-5 text-[#D4AF37]" />
                    <h3 className="font-royal text-sm font-semibold tracking-[0.1em] uppercase text-[#F5E6C8]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#F5E6C8]/70">
                      {pillar.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
