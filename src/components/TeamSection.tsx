"use client";

import { motion } from "framer-motion";
import { UserRound, Phone } from "lucide-react";
import type { TeamMember } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

export default function TeamSection({ team }: { team: TeamMember[] }) {
  const groups = Array.from(new Set(team.map((m) => m.roleGroup)));

  return (
    <section
      id="team"
      className="relative py-24 sm:py-32 bg-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Leadership & Organizers"
          title="THE ROYAL COUNCIL"
          tamilSubtitle="அரசவைக் குழு"
          description="Honouring the patrons, faculty mentors, student coordinators, and organizing committee guiding AATHIRAI '27. Placeholder profiles can be updated in the Admin Dashboard."
        />

        <div className="space-y-14">
          {groups.map((group) => {
            const members = team.filter((m) => m.roleGroup === group);
            return (
              <div key={group}>
                <div className="flex items-center gap-4 mb-6">
                  <span className="h-px flex-1 bg-[#D4AF37]/20" />
                  <h3 className="font-royal text-xs sm:text-sm tracking-[0.26em] uppercase text-[#D4AF37]">
                    {group}
                  </h3>
                  <span className="h-px flex-1 bg-[#D4AF37]/20" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
                  {members.map((member, idx) => (
                    <motion.article
                      key={member.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: idx * 0.05 }}
                      className="royal-card w-full p-6 rounded-[2px] flex flex-col items-center text-center"
                    >
                      <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-[#D4AF37]/40 bg-[#4A1018]/40 flex items-center justify-center mb-4">
                        {member.photoUrl ? (
                          <img
                            src={member.photoUrl}
                            alt={member.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound className="h-10 w-10 text-[#D4AF37]/75" />
                        )}
                      </div>
                      <p className="font-royal text-[11px] tracking-[0.2em] uppercase text-[#D4AF37]">
                        {member.designation}
                      </p>
                      <h4 className="mt-1.5 font-royal text-lg font-semibold text-[#F5E6C8]">
                        {member.name}
                      </h4>
                      {member.department ? (
                        <p className="mt-1 text-xs text-[#F5E6C8]/70">
                          {member.department}
                        </p>
                      ) : null}
                      {member.contact ? (
                        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#D4AF37]/85">
                          <Phone className="h-3 w-3" />
                          {member.contact}
                        </p>
                      ) : null}
                    </motion.article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
