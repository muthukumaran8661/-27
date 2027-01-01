import { NextResponse } from "next/server";
import { getEventStatus } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getEventStatus(Date.now()), {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
