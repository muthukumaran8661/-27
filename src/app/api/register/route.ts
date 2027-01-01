import { NextRequest, NextResponse } from "next/server";
import { createRegistration, getPublicSiteData } from "@/lib/db";
import { getEventStatus } from "@/lib/time";
import { registrationInputSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let siteData;
  try {
    siteData = await getPublicSiteData();
  } catch {
    siteData = null;
  }

  // 1. Authoritative server-side deadline check (Asia/Kolkata)
  const status = getEventStatus(
    Date.now(),
    siteData?.contact.registrationCloseIso
  );
  if (!status.isRegistrationOpen) {
    return NextResponse.json(
      {
        error: "REGISTRATION CLOSED",
        message:
          "Registration officially closed on " +
          (siteData?.contact.registrationCloseDisplay ||
            "January 31, 2027 at 06:00 PM IST (Asia/Kolkata)") +
          ".",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = registrationInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please check all required fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;

  try {
    const resolvedSiteData = siteData ?? (await getPublicSiteData());
    const selectedEvent = resolvedSiteData.events.find(
      (e) => e.id === input.eventId
    );
    if (!selectedEvent) {
      return NextResponse.json(
        { error: "The selected event could not be found." },
        { status: 404 }
      );
    }

    if (input.participationType === "team" && !input.teamName.trim()) {
      return NextResponse.json(
        { error: "Please enter a team name for team participation." },
        { status: 400 }
      );
    }

    const record = await createRegistration({
      studentName: input.studentName,
      collegeName: input.collegeName,
      department: input.department,
      yearOfStudy: input.yearOfStudy,
      email: input.email,
      mobile: input.mobile,
      eventId: selectedEvent.id,
      eventTitle: selectedEvent.title,
      participationType: input.participationType,
      teamName: input.participationType === "team" ? input.teamName : "",
      teamMembers: input.participationType === "team" ? input.teamMembers : "",
    });

    return NextResponse.json(
      {
        success: true,
        registration: {
          registrationCode: record.registrationCode,
          studentName: record.studentName,
          eventTitle: record.eventTitle,
          participationType: record.participationType,
          teamName: record.teamName,
          createdAt: record.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "DUPLICATE_REGISTRATION") {
      return NextResponse.json(
        {
          error:
            "This email address is already registered for the selected event.",
        },
        { status: 409 }
      );
    }
    console.error("Registration failed:", err);
    return NextResponse.json(
      { error: "Registration could not be saved. Please try again later." },
      { status: 500 }
    );
  }
}
