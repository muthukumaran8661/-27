import { NextResponse } from "next/server";
import { getAuthenticatedAdmin, isAdminAuthConfigured } from "@/lib/auth";
import { getStorageMode } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  return NextResponse.json({
    authenticated: Boolean(admin),
    email: admin?.email ?? null,
    configured: isAdminAuthConfigured(),
    storageMode: getStorageMode(),
  });
}
