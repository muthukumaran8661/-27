import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { deleteScheduleItem, upsertScheduleItem } from "@/lib/db";
import { scheduleInputSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = scheduleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid schedule item." },
        { status: 400 }
      );
    }
    const saved = await upsertScheduleItem(parsed.data);
    return NextResponse.json({ item: saved });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to save schedule item." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  return POST(req);
}

export async function DELETE(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing schedule item id." }, { status: 400 });

  try {
    await deleteScheduleItem(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete schedule item." }, { status: 500 });
  }
}
