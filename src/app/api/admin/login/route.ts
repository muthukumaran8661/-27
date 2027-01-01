import { NextRequest, NextResponse } from "next/server";
import {
  buildAdminCookieOptions,
  checkLoginRateLimit,
  clearLoginRateLimit,
  createSessionToken,
  isAdminAuthConfigured,
  recordFailedLoginAttempt,
  verifyAdminCredentialsAsync,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "local";
}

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

  let body: { email?: string; password?: string; rememberMe?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");
  const rememberMe = Boolean(body.rememberMe);

  if (!email || !password) {
    return NextResponse.json(
      { error: "Admin email/username and password are required." },
      { status: 400 }
    );
  }

  const rateKey = `${getClientIp(req)}:${email.toLowerCase()}`;
  const limit = checkLoginRateLimit(rateKey);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Please wait ${limit.retryAfterSeconds} seconds and try again.`,
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const authCheck = await verifyAdminCredentialsAsync(email, password);
  if (!authCheck.ok || !authCheck.email) {
    const attempt = recordFailedLoginAttempt(rateKey);
    if (attempt.locked) {
      return NextResponse.json(
        {
          error: `Account login temporarily locked due to repeated failed attempts. Retry in ${attempt.retryAfterSeconds} seconds.`,
          retryAfterSeconds: attempt.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(attempt.retryAfterSeconds) },
        }
      );
    }
    return NextResponse.json(
      {
        error: `Invalid administrator credentials. ${attempt.remainingAttempts} attempt${attempt.remainingAttempts === 1 ? "" : "s"} remaining before temporary lockout.`,
      },
      { status: 401 }
    );
  }

  clearLoginRateLimit(rateKey);

  const normalizedEmail = authCheck.email;
  const session = createSessionToken(normalizedEmail, rememberMe);
  if (!session) {
    return NextResponse.json(
      { error: "Unable to create session token." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({
    success: true,
    email: normalizedEmail,
    role: "admin",
    redirectTo: "/admin/dashboard",
  });
  res.cookies.set({
    ...buildAdminCookieOptions(session.maxAge),
    value: session.token,
  });
  return res;
}
