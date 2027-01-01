"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertTriangle,
  Lock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type { SymposiumEvent } from "@/lib/types";
import { SectionHeading } from "./RoyalDivider";

interface RegistrationConfirmation {
  registrationCode: string;
  studentName: string;
  eventTitle: string;
  participationType: "individual" | "team";
  teamName?: string;
  createdAt: string;
}

export default function RegistrationSection({
  events,
  selectedEventId,
  isRegistrationOpen,
  registrationCloseDisplay,
  onStatusClosed,
}: {
  events: SymposiumEvent[];
  selectedEventId?: string;
  isRegistrationOpen: boolean;
  registrationCloseDisplay: string;
  onStatusClosed?: () => void;
}) {
  const [studentName, setStudentName] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [department, setDepartment] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState<
    "I Year" | "II Year" | "III Year" | "IV Year" | "PG / Other"
  >("III Year");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [eventId, setEventId] = useState(selectedEventId || events[0]?.id || "");
  const [participationType, setParticipationType] = useState<
    "individual" | "team"
  >("individual");
  const [teamName, setTeamName] = useState("");
  const [teamMembers, setTeamMembers] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmation, setConfirmation] =
    useState<RegistrationConfirmation | null>(null);

  useEffect(() => {
    if (selectedEventId) {
      setEventId(selectedEventId);
      const evt = events.find((e) => e.id === selectedEventId);
      if (evt) {
        setParticipationType(evt.isTeamEvent ? "team" : "individual");
      }
    }
  }, [selectedEventId, events]);

  const activeEvent = events.find((e) => e.id === eventId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isRegistrationOpen) {
      setErrorMessage("REGISTRATION CLOSED");
      return;
    }

    if (studentName.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (collegeName.trim().length < 2) {
      setErrorMessage("Please enter your college name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (!/^[+]?[\d\s-]{10,15}$/.test(mobile.trim())) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!eventId) {
      setErrorMessage("Please select an event.");
      return;
    }
    if (participationType === "team" && !teamName.trim()) {
      setErrorMessage("Please enter a team name for team participation.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          collegeName,
          department,
          yearOfStudy,
          email,
          mobile,
          eventId,
          participationType,
          teamName,
          teamMembers,
        }),
      });
      const data = await res.json();

      if (res.status === 403) {
        setErrorMessage(
          data.message ||
            "Registration closed on January 31, 2027 at 06:00 PM IST."
        );
        onStatusClosed?.();
        return;
      }

      if (!res.ok) {
        setErrorMessage(data.error || "Unable to complete registration.");
        return;
      }

      setConfirmation(data.registration);
    } catch {
      setErrorMessage(
        "Network error while submitting registration. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmation(null);
    setErrorMessage(null);
    setStudentName("");
    setTeamName("");
    setTeamMembers("");
  };

  return (
    <section
      id="register"
      className="relative py-24 sm:py-32 bg-[#100B08] border-t border-[#D4AF37]/15 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(74,16,24,0.38),transparent_60%)] pointer-events-none" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Official Symposium Registration"
          title="CLAIM YOUR PLACE"
          tamilSubtitle="முன்பதிவு"
          description={`Registration closes on ${registrationCloseDisplay} (Asia/Kolkata). Deadlines are strictly enforced server-side.`}
        />

        {!isRegistrationOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="royal-card border-[#D4AF37]/50 p-10 sm:p-14 text-center rounded-[2px]"
          >
            <div className="mx-auto mb-5 h-16 w-16 rounded-full border border-[#D4AF37]/40 bg-[#4A1018]/60 flex items-center justify-center">
              <Lock className="h-7 w-7 text-[#D4AF37]" />
            </div>
            <h3 className="font-royal text-3xl sm:text-4xl font-semibold text-royal-gold tracking-[0.16em]">
              REGISTRATION CLOSED
            </h3>
            <p className="mt-4 text-sm sm:text-base text-[#F5E6C8]/80 max-w-lg mx-auto leading-relaxed">
              The registration portal for AATHIRAI &apos;27 officially closed on{" "}
              <strong className="text-[#D4AF37]">
                January 31, 2027 at 06:00 PM IST (Asia/Kolkata)
              </strong>
              . For urgent queries, please reach out through the contact assembly
              below.
            </p>
          </motion.div>
        ) : confirmation ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="royal-card border-[#D4AF37]/60 p-8 sm:p-12 text-center rounded-[2px]"
          >
            <CheckCircle2 className="mx-auto h-14 w-14 text-[#D4AF37] mb-4" />
            <p className="font-royal text-xs tracking-[0.28em] uppercase text-[#D4AF37]">
              Registration Confirmed
            </p>
            <h3 className="mt-2 font-royal text-2xl sm:text-3xl font-semibold text-[#F5E6C8]">
              Welcome to AATHIRAI &apos;27
            </h3>
            <div className="mt-6 mx-auto max-w-md border border-[#D4AF37]/35 bg-[#100B08]/90 p-5 text-left space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#D4AF37]/15 pb-2">
                <span className="text-[#F5E6C8]/65">Reference ID</span>
                <span className="font-mono font-semibold text-[#D4AF37]">
                  {confirmation.registrationCode}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/65">Participant</span>
                <span className="text-[#F5E6C8] text-right">
                  {confirmation.studentName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/65">Event</span>
                <span className="text-[#F5E6C8] text-right">
                  {confirmation.eventTitle}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#F5E6C8]/65">Format</span>
                <span className="capitalize text-[#F5E6C8]">
                  {confirmation.participationType}
                  {confirmation.teamName ? ` (${confirmation.teamName})` : ""}
                </span>
              </div>
            </div>
            <p className="mt-5 text-xs text-[#F5E6C8]/65">
              Please save your Reference ID for check-in at the registration
              desk.
            </p>
            <button
              type="button"
              onClick={resetForm}
              className="mt-7 royal-btn-secondary px-7 py-3 font-royal text-xs tracking-[0.2em] uppercase rounded-[2px] cursor-pointer"
            >
              Register for Another Event
            </button>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="royal-card p-6 sm:p-10 rounded-[2px] space-y-6"
            noValidate
          >
            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-4 border border-red-400/40 bg-[#4A1018]/65 text-sm text-[#F5E6C8]"
              >
                <AlertTriangle className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Student Name *
                </span>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                />
              </label>

              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  College Name *
                </span>
                <input
                  type="text"
                  required
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder="Enter your institution"
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                />
              </label>

              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Department *
                </span>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., CSE / ECE / Mechanical"
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                />
              </label>

              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Year of Study *
                </span>
                <select
                  value={yearOfStudy}
                  onChange={(e) =>
                    setYearOfStudy(
                      e.target.value as
                        | "I Year"
                        | "II Year"
                        | "III Year"
                        | "IV Year"
                        | "PG / Other"
                    )
                  }
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                >
                  <option value="I Year">I Year</option>
                  <option value="II Year">II Year</option>
                  <option value="III Year">III Year</option>
                  <option value="IV Year">IV Year</option>
                  <option value="PG / Other">PG / Other</option>
                </select>
              </label>

              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Email Address *
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu.in"
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                />
              </label>

              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Mobile Number *
                </span>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#D4AF37]/15">
              <label className="block">
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Select Event *
                </span>
                <select
                  value={eventId}
                  onChange={(e) => {
                    setEventId(e.target.value);
                    const nextEvt = events.find((ev) => ev.id === e.target.value);
                    if (nextEvt) {
                      setParticipationType(
                        nextEvt.isTeamEvent ? "team" : "individual"
                      );
                    }
                  }}
                  className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
                {activeEvent ? (
                  <p className="mt-1.5 text-[11px] text-[#F5E6C8]/60">
                    Team size: {activeEvent.teamSize}
                  </p>
                ) : null}
              </label>

              <div>
                <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                  Participation Type
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(["individual", "team"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setParticipationType(type)}
                      className={`py-3 text-xs font-royal tracking-[0.16em] uppercase border rounded-[2px] cursor-pointer transition-colors ${
                        participationType === type
                          ? "bg-[#D4AF37] text-[#100B08] border-[#E5C76B] font-semibold"
                          : "bg-[#100B08] text-[#F5E6C8]/75 border-[#D4AF37]/30 hover:border-[#D4AF37]/60"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {participationType === "team" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="block">
                  <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                    Team Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Enter team name"
                    className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                  />
                </label>

                <label className="block">
                  <span className="block font-royal text-[11px] tracking-[0.18em] uppercase text-[#D4AF37] mb-2">
                    Team Members (Optional)
                  </span>
                  <input
                    type="text"
                    value={teamMembers}
                    onChange={(e) => setTeamMembers(e.target.value)}
                    placeholder="Comma-separated member names"
                    className="w-full px-4 py-3 bg-[#100B08] border border-[#D4AF37]/30 text-sm text-[#F5E6C8] placeholder:text-[#F5E6C8]/35 focus:outline-none focus:border-[#D4AF37] rounded-[2px]"
                  />
                </label>
              </div>
            ) : null}

            <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#D4AF37]/15">
              <p className="inline-flex items-center gap-2 text-xs text-[#F5E6C8]/65">
                <ShieldCheck className="h-4 w-4 text-[#D4AF37] shrink-0" />
                Stored securely with server-side deadline verification.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="royal-btn-primary px-9 py-3.5 font-royal text-xs font-semibold tracking-[0.22em] uppercase rounded-[2px] inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Registration"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
