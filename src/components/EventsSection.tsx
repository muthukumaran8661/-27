"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  MapPin,
  Trophy,
  User,
  Users,
  X,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import type { EventCategory, SymposiumEvent } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

const FILTERS: { id: "all" | EventCategory; label: string }[] = [
  { id: "all", label: "All Events" },
  { id: "technical", label: "Technical Events" },
  { id: "non-technical", label: "Non-Technical Events" },
  { id: "workshop", label: "Workshops" },
  { id: "special", label: "Special Events" },
];

const CATEGORY_LABELS: Record<EventCategory, string> = {
  technical: "Technical Event",
  "non-technical": "Non-Technical Event",
  workshop: "Workshop",
  special: "Special Event",
};

export default function EventsSection({
  events,
  isRegistrationOpen,
  onSelectEventForRegistration,
}: {
  events: SymposiumEvent[];
  isRegistrationOpen: boolean;
  onSelectEventForRegistration: (eventId: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<"all" | EventCategory>("all");
  const [selectedEvent, setSelectedEvent] = useState<SymposiumEvent | null>(null);

  const filtered =
    activeFilter === "all"
      ? events
      : events.filter((e) => e.category === activeFilter);

  useEffect(() => {
    if (!selectedEvent) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedEvent(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedEvent]);

  const handleRegisterClick = (eventId: string) => {
    setSelectedEvent(null);
    onSelectEventForRegistration(eventId);
    const el = document.getElementById("register");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="events"
      className="relative py-24 sm:py-32 bg-[#100B08] border-t border-[#D4AF37]/15"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Symposium Competitions & Tracks"
          title="THE ROYAL ARENA"
          tamilSubtitle="அறிவியல் மற்றும் கலைக்களம்"
          description="Explore technical challenges, non-technical contests, hands-on workshops, and signature flagship events. Sample slots marked TBD can be edited anytime via the Admin Dashboard."
        />

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-12"
          role="tablist"
          aria-label="Event Categories"
        >
          {FILTERS.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(f.id)}
                className={`px-4 sm:px-5 py-2.5 font-royal text-[11px] tracking-[0.18em] uppercase border transition-all rounded-[2px] cursor-pointer ${
                  active
                    ? "bg-[#D4AF37] text-[#100B08] border-[#E5C76B] font-semibold"
                    : "bg-[#1a110d]/70 text-[#F5E6C8]/80 border-[#D4AF37]/25 hover:border-[#D4AF37]/65 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Event Cards Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 border border-[#D4AF37]/20 bg-[#1a110d]/40">
            <p className="font-royal text-sm tracking-[0.18em] uppercase text-[#F5E6C8]/70">
              No events currently listed in this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {filtered.map((evt, idx) => (
              <motion.article
                key={evt.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                className="royal-card group flex flex-col rounded-[2px] overflow-hidden"
              >
                {/* Poster / Header Visual */}
                <div className="relative h-48 overflow-hidden bg-[#1a110d] border-b border-[#D4AF37]/20">
                  <img
                    src={evt.posterUrl || "/images/chola-pillars.jpg"}
                    alt={evt.title}
                    className="h-full w-full object-cover object-center opacity-75 transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#100B08] via-[#100B08]/35 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-[#100B08]/85 border border-[#D4AF37]/40 font-royal text-[10px] tracking-[0.18em] uppercase text-[#D4AF37]">
                      {CATEGORY_LABELS[evt.category]}
                    </span>
                    {evt.isPlaceholder ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 bg-[#4A1018]/90 border border-[#D4AF37]/30 text-[10px] text-[#F5E6C8]/90"
                        title="Editable sample slot — supply official details in Admin"
                      >
                        <AlertCircle className="h-3 w-3 text-[#D4AF37]" />
                        Editable
                      </span>
                    ) : null}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    {evt.tamilTitle ? (
                      <p className="font-tamil text-xs text-[#D4AF37]/90 mb-0.5">
                        {evt.tamilTitle}
                      </p>
                    ) : null}
                    <h3 className="font-royal text-lg font-semibold text-[#F5E6C8] leading-snug">
                      {evt.title}
                    </h3>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-col flex-1 p-5 sm:p-6">
                  <p className="text-sm text-[#F5E6C8]/75 leading-relaxed line-clamp-3">
                    {evt.shortDescription}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#D4AF37]/15 space-y-2 text-xs text-[#F5E6C8]/75">
                    <div className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                      <span>{evt.teamSize}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                      <span>{evt.timing}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                      <span className="truncate">{evt.coordinatorName}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(evt)}
                      className="royal-btn-secondary flex-1 py-2.5 text-[11px] font-royal tracking-[0.18em] uppercase rounded-[2px] cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRegisterClick(evt.id)}
                      className="royal-btn-primary flex-1 py-2.5 text-[11px] font-royal font-semibold tracking-[0.18em] uppercase rounded-[2px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isRegistrationOpen ? "Register" : "Status"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Event Modal */}
      <AnimatePresence>
        {selectedEvent ? (
          <motion.div
            key="event-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
          >
            <motion.div
              key="event-modal-panel"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-event-title"
              className="relative w-full max-w-2xl bg-[#140e0b] border border-[#D4AF37]/45 shadow-2xl max-h-[90vh] overflow-y-auto rounded-[2px]"
            >
              <div className="relative h-52 sm:h-60 overflow-hidden border-b border-[#D4AF37]/25">
                <img
                  src={selectedEvent.posterUrl || "/images/hero-palace.jpg"}
                  alt={selectedEvent.title}
                  className="h-full w-full object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#140e0b] via-[#140e0b]/40 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-4 right-4 p-2 bg-[#100B08]/80 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#4A1018] rounded-[2px] cursor-pointer"
                  aria-label="Close event details"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6">
                  <span className="inline-block px-2.5 py-1 bg-[#4A1018]/90 border border-[#D4AF37]/40 font-royal text-[10px] tracking-[0.2em] uppercase text-[#D4AF37] mb-2">
                    {CATEGORY_LABELS[selectedEvent.category]}
                  </span>
                  <h3
                    id="modal-event-title"
                    className="font-royal text-2xl sm:text-3xl font-semibold text-[#F5E6C8]"
                  >
                    {selectedEvent.title}
                  </h3>
                  {selectedEvent.tamilTitle ? (
                    <p className="font-tamil text-sm text-[#D4AF37]">
                      {selectedEvent.tamilTitle}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                {selectedEvent.isPlaceholder ? (
                  <div className="flex items-start gap-2.5 p-3.5 bg-[#4A1018]/35 border border-[#D4AF37]/30 text-xs text-[#F5E6C8]/90">
                    <AlertCircle className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span>
                      This event contains editable sample placeholders. Update
                      official rules, coordinators, prizes, and timings from the{" "}
                      <strong className="text-[#D4AF37]">Admin Dashboard</strong>.
                    </span>
                  </div>
                ) : null}

                <div>
                  <h4 className="font-royal text-xs tracking-[0.22em] uppercase text-[#D4AF37] mb-2">
                    Overview
                  </h4>
                  <p className="text-sm sm:text-base text-[#F5E6C8]/85 leading-relaxed">
                    {selectedEvent.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 border border-[#D4AF37]/20 bg-[#100B08]/70 flex items-start gap-2.5">
                    <Users className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]/80">
                        Team Size
                      </p>
                      <p className="text-[#F5E6C8]">{selectedEvent.teamSize}</p>
                    </div>
                  </div>
                  <div className="p-3.5 border border-[#D4AF37]/20 bg-[#100B08]/70 flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]/80">
                        Timing
                      </p>
                      <p className="text-[#F5E6C8]">{selectedEvent.timing}</p>
                    </div>
                  </div>
                  <div className="p-3.5 border border-[#D4AF37]/20 bg-[#100B08]/70 flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]/80">
                        Venue
                      </p>
                      <p className="text-[#F5E6C8]">{selectedEvent.venue}</p>
                    </div>
                  </div>
                  <div className="p-3.5 border border-[#D4AF37]/20 bg-[#100B08]/70 flex items-start gap-2.5">
                    <Trophy className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#D4AF37]/80">
                        Awards / Recognition
                      </p>
                      <p className="text-[#F5E6C8]">{selectedEvent.prizeInfo}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-royal text-xs tracking-[0.22em] uppercase text-[#D4AF37] mb-3">
                    Rules &amp; Regulations
                  </h4>
                  <ul className="space-y-2 text-sm text-[#F5E6C8]/80">
                    {selectedEvent.rules.map((rule, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-[#D4AF37] text-xs mt-1">◆</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 border border-[#D4AF37]/20 bg-[#100B08]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]/80">
                      Event Coordinator
                    </p>
                    <p className="text-[#F5E6C8] font-medium">
                      {selectedEvent.coordinatorName}
                    </p>
                  </div>
                  {selectedEvent.coordinatorPhone ? (
                    <p className="text-xs text-[#F5E6C8]/75">
                      {selectedEvent.coordinatorPhone}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRegisterClick(selectedEvent.id)}
                    className="royal-btn-primary flex-1 py-3 font-royal text-xs font-semibold tracking-[0.22em] uppercase rounded-[2px] cursor-pointer"
                  >
                    {isRegistrationOpen
                      ? "Register for This Event"
                      : "Registration Closed"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(null)}
                    className="royal-btn-secondary px-6 py-3 font-royal text-xs tracking-[0.2em] uppercase rounded-[2px] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
