import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { updateContactSettings } from "@/lib/db";
import { contactSettingsSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = contactSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact details." },
        { status: 400 }
      );
    }
    const saved = await updateContactSettings(parsed.data);
    return NextResponse.json({ contact: saved });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update contact details." }, { status: 500 });
  }
}
