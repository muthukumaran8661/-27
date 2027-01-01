import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/db";
import { getEventStatus } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPublicSiteData();
    return NextResponse.json(
      getEventStatus(Date.now(), data.contact.registrationCloseIso),
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch {
    return NextResponse.json(getEventStatus(Date.now()), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
