"use client";

import { useCallback, useState } from "react";
import type {
  ContactSettings,
  GalleryItem,
  ScheduleItem,
  Sponsor,
  SymposiumEvent,
  TeamMember,
} from "@/lib/types";
import RoyalLoader from "./RoyalLoader";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import CountdownSection from "./CountdownSection";
import AboutSection from "./AboutSection";
import EventsSection from "./EventsSection";
import ScheduleSection from "./ScheduleSection";
import RegistrationSection from "./RegistrationSection";
import GallerySection from "./GallerySection";
import TeamSection from "./TeamSection";
import SponsorsSection from "./SponsorsSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";

interface SymposiumClientProps {
  events: SymposiumEvent[];
  schedule: ScheduleItem[];
  gallery: GalleryItem[];
  team: TeamMember[];
  sponsors: Sponsor[];
  contact: ContactSettings;
  status: {
    serverNowMs: number;
    eventStartMs: number;
    registrationCloseIso: string;
    isRegistrationOpen: boolean;
    hasEventStarted: boolean;
  };
}

export default function SymposiumClient({
  events,
  schedule,
  gallery,
  team,
  sponsors,
  contact,
  status,
}: SymposiumClientProps) {
  const [isRegistrationOpen, setIsRegistrationOpen] = useState(
    status.isRegistrationOpen
  );
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(
    events[0]?.id
  );

  const handleStatusChange = useCallback((regOpen: boolean) => {
    setIsRegistrationOpen(regOpen);
  }, []);

  return (
    <div className="min-h-screen bg-[#100B08] text-[#F5E6C8]">
      <RoyalLoader />
      <Navbar isRegistrationOpen={isRegistrationOpen} />

      <main>
        <HeroSection
          eventDateDisplay={contact.eventDateDisplay}
          isRegistrationOpen={isRegistrationOpen}
        />

        <CountdownSection
          initialServerNowMs={status.serverNowMs}
          eventStartMs={status.eventStartMs}
          registrationCloseIso={status.registrationCloseIso}
          eventDateDisplay={contact.eventDateDisplay}
          onStatusChange={handleStatusChange}
        />

        <AboutSection />

        <EventsSection
          events={events}
          isRegistrationOpen={isRegistrationOpen}
          onSelectEventForRegistration={(id) => setSelectedEventId(id)}
        />

        <ScheduleSection schedule={schedule} />

        <RegistrationSection
          events={events}
          selectedEventId={selectedEventId}
          isRegistrationOpen={isRegistrationOpen}
          registrationCloseDisplay={contact.registrationCloseDisplay}
          onStatusClosed={() => setIsRegistrationOpen(false)}
        />

        <GallerySection gallery={gallery} />

        <TeamSection team={team} />

        <SponsorsSection sponsors={sponsors} />

        <ContactSection contact={contact} />
      </main>

      <Footer contact={contact} />
    </div>
  );
}
