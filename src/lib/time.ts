export const EVENT_TIMEZONE = process.env.EVENT_TIMEZONE || "Asia/Kolkata";

// February 1, 2027 – 09:00 AM IST (Asia/Kolkata, UTC+05:30)
export const EVENT_DATE_ISO =
  process.env.EVENT_DATE_ISO || "2027-02-01T09:00:00+05:30";

// January 31, 2027 – 06:00 PM IST (Asia/Kolkata, UTC+05:30)
export const REGISTRATION_CLOSE_ISO =
  process.env.REGISTRATION_CLOSE_ISO || "2027-01-31T18:00:00+05:30";

export function getEventStatus(
  referenceNowMs: number = Date.now(),
  overrideRegistrationCloseIso?: string
) {
  const eventStartMs = Date.parse(EVENT_DATE_ISO);
  const candidateCloseIso =
    overrideRegistrationCloseIso && !Number.isNaN(Date.parse(overrideRegistrationCloseIso))
      ? overrideRegistrationCloseIso
      : REGISTRATION_CLOSE_ISO;
  const regCloseMs = Date.parse(candidateCloseIso);

  return {
    serverNowIso: new Date(referenceNowMs).toISOString(),
    serverNowMs: referenceNowMs,
    timezone: EVENT_TIMEZONE,
    eventDateIso: EVENT_DATE_ISO,
    eventStartMs,
    registrationCloseIso: candidateCloseIso,
    registrationCloseMs: regCloseMs,
    isRegistrationOpen: referenceNowMs < regCloseMs,
    hasEventStarted: referenceNowMs >= eventStartMs,
  };
}

export function formatIstDateTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: EVENT_TIMEZONE,
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
