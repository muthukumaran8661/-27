import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/db";
import { getEventStatus } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    const status = getEventStatus(Date.now(), data.contact.registrationCloseIso);
    return NextResponse.json(
      { ...data, status },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Failed to fetch public site data:", err);
    return NextResponse.json(
      { error: "Unable to load symposium data right now." },
      { status: 500 }
    );
  }
}
