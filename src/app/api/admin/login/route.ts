import { NextRequest, NextResponse } from "next/server";
import {
  buildAdminCookieOptions,
  createSessionToken,
  isAdminAuthConfigured,
  verifyAdminCredentials,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin authentication is not configured on the server. Set ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and ADMIN_SESSION_SECRET in .env.local.",
      },
      { status: 503 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  if (!verifyAdminCredentials(email, password)) {
    return NextResponse.json(
      { error: "Invalid administrator credentials." },
      { status: 401 }
    );
  }

  const token = createSessionToken(email.toLowerCase());
  if (!token) {
    return NextResponse.json(
      { error: "Unable to create session token." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ success: true, email: email.toLowerCase() });
  res.cookies.set({ ...buildAdminCookieOptions(), value: token });
  return res;
}
