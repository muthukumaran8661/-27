import { getPublicSiteData } from "@/lib/db";
import { getEventStatus } from "@/lib/time";
import SymposiumClient from "@/components/SymposiumClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [siteData, status] = await Promise.all([
    getPublicSiteData(),
    Promise.resolve(getEventStatus(Date.now())),
  ]);

  return (
    <SymposiumClient
      events={siteData.events}
      schedule={siteData.schedule}
      gallery={siteData.gallery}
      team={siteData.team}
      sponsors={siteData.sponsors}
      contact={siteData.contact}
      status={{
        serverNowMs: status.serverNowMs,
        eventStartMs: status.eventStartMs,
        registrationCloseIso: status.registrationCloseIso,
        isRegistrationOpen: status.isRegistrationOpen,
        hasEventStarted: status.hasEventStarted,
      }}
    />
  );
}
