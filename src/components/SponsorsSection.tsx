"use client";

import { motion } from "framer-motion";
import { Award, ExternalLink } from "lucide-react";
import type { Sponsor, SponsorTier } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

const TIER_ORDER: SponsorTier[] = [
  "title",
  "gold",
  "silver",
  "event-partner",
  "media-partner",
];

const TIER_LABELS: Record<SponsorTier, string> = {
  title: "Title Sponsor",
  gold: "Gold Sponsors",
  silver: "Silver Sponsors",
  "event-partner": "Event Partners",
  "media-partner": "Media Partners",
};

export default function SponsorsSection({
  sponsors,
}: {
  sponsors: Sponsor[];
}) {
  return (
    <section
      id="sponsors"
      className="relative py-24 sm:py-28 bg-gradient-to-b from-[#100B08] via-[#1a0c10] to-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Partnerships & Patronage"
          title="OUR ALLIES"
          tamilSubtitle="எமது கூட்டாளர்கள்"
          description="Sponsorship and partnership tiers for AATHIRAI '27. Official partner names, logos, and external links can be added through the Admin Dashboard."
        />

        <div className="space-y-12">
          {TIER_ORDER.map((tier) => {
            const tierItems = sponsors.filter((s) => s.tier === tier);
            if (tierItems.length === 0) return null;
            const isTitle = tier === "title";

            return (
              <div key={tier} className="text-center">
                <p className="font-royal text-[11px] tracking-[0.28em] uppercase text-[#D4AF37] mb-5">
                  {TIER_LABELS[tier]}
                </p>
                <div
                  className={`flex flex-wrap items-center justify-center gap-5 ${
                    isTitle ? "max-w-lg mx-auto" : ""
                  }`}
                >
                  {tierItems.map((sp) => {
                    const cardContent = (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className={`royal-card rounded-[2px] flex flex-col items-center justify-center text-center transition-all ${
                          isTitle
                            ? "w-full sm:w-96 px-8 py-10 border-[#D4AF37]/45"
                            : "w-full sm:w-64 px-6 py-7"
                        }`}
                      >
                        {sp.logoUrl ? (
                          <img
                            src={sp.logoUrl}
                            alt={sp.name}
                            className="h-14 w-auto object-contain mb-3"
                          />
                        ) : (
                          <Award className="h-7 w-7 text-[#D4AF37]/65 mb-2.5" />
                        )}
                        <p className="font-royal text-sm sm:text-base font-medium text-[#F5E6C8]">
                          {sp.name}
                        </p>
                        {sp.websiteUrl ? (
                          <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#D4AF37]/80">
                            Visit Partner <ExternalLink className="h-3 w-3" />
                          </span>
                        ) : null}
                      </motion.div>
                    );

                    return sp.websiteUrl ? (
                      <a
                        key={sp.id}
                        href={sp.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto"
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <div key={sp.id} className="w-full sm:w-auto">
                        {cardContent}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
