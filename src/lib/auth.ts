import crypto from "crypto";
import { cookies } from "next/headers";
import { findAdminByEmailOrUsername, hasDatabaseAdmins } from "./db";

export const ADMIN_COOKIE_NAME = "aathirai27_admin_session";
export const STANDARD_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
export const REMEMBER_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Rate limit store (per IP+email key): max 5 failed attempts per 15 minutes
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;

const failedLoginAttempts = new Map<
  string,
  { count: number; firstAttemptAt: number; lockedUntil: number }
>();

// Revoked session JTIs (server-side invalidation on logout)
const revokedSessionIds = new Map<string, number>();

function cleanupExpiredMaps() {
  const now = Date.now();
  const nowSec = Math.floor(now / 1000);
  for (const [key, entry] of failedLoginAttempts.entries()) {
    if (now > entry.lockedUntil && now - entry.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
      failedLoginAttempts.delete(key);
    }
  }
  for (const [jti, exp] of revokedSessionIds.entries()) {
    if (exp < nowSec) {
      revokedSessionIds.delete(jti);
    }
  }
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  cleanupExpiredMaps();
  const now = Date.now();
  const entry = failedLoginAttempts.get(key);
  if (!entry) {
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS,
    };
  }
  if (entry.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000),
      remainingAttempts: 0,
    };
  }
  if (now - entry.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    failedLoginAttempts.delete(key);
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS,
    };
  }
  return {
    allowed: true,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, RATE_LIMIT_MAX_ATTEMPTS - entry.count),
  };
}

export function recordFailedLoginAttempt(key: string): {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
} {
  cleanupExpiredMaps();
  const now = Date.now();
  const existing = failedLoginAttempts.get(key);
  if (!existing || now - existing.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    failedLoginAttempts.set(key, {
      count: 1,
      firstAttemptAt: now,
      lockedUntil: 0,
    });
    return {
      locked: false,
      retryAfterSeconds: 0,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS - 1,
    };
  }
  existing.count += 1;
  if (existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    existing.lockedUntil = now + RATE_LIMIT_WINDOW_MS;
    failedLoginAttempts.set(key, existing);
    return {
      locked: true,
      retryAfterSeconds: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
      remainingAttempts: 0,
    };
  }
  failedLoginAttempts.set(key, existing);
  return {
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS - existing.count,
  };
}

export function clearLoginRateLimit(key: string) {
  failedLoginAttempts.delete(key);
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret && secret.length >= 24) return secret;
  return null;
}

export function isAdminAuthConfigured(): boolean {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  const secret = getSessionSecret();
  return Boolean(email && (password || passwordHash) && secret);
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyScryptHash(inputPassword: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(inputPassword, salt, 64);
  const expected = Buffer.from(keyHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyPassword(inputPassword: string): boolean {
  const storedHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (storedHash && storedHash.includes(":")) {
    return verifyScryptHash(inputPassword, storedHash);
  }

  const plainPassword = process.env.ADMIN_PASSWORD;
  if (!plainPassword) return false;
  const salt = crypto
    .createHash("sha256")
    .update("aathirai27-auth")
    .digest("hex")
    .slice(0, 16);
  const derivedInput = crypto.scryptSync(inputPassword, salt, 32);
  const derivedStored = crypto.scryptSync(plainPassword, salt, 32);
  return crypto.timingSafeEqual(derivedInput, derivedStored);
}

export async function verifyAdminCredentialsAsync(
  emailOrUsername: string,
  password: string
): Promise<{ ok: boolean; email: string | null }> {
  const secret = getSessionSecret();
  if (!secret) return { ok: false, email: null };

  // 1. Check database-backed ADMIN accounts first (enforces role === "ADMIN")
  const dbAdmin = await findAdminByEmailOrUsername(emailOrUsername);
  if (dbAdmin && dbAdmin.role === "ADMIN") {
    const ok = verifyScryptHash(password, dbAdmin.passwordHash);
    return { ok, email: ok ? dbAdmin.email : null };
  }

  // If database already has seeded admins, do not allow env fallback bypass
  if (await hasDatabaseAdmins()) {
    return { ok: false, email: null };
  }

  // 2. Fallback to environment credentials only before DB seeding
  if (!isAdminAuthConfigured()) return { ok: false, email: null };
  const ok = verifyAdminCredentials(emailOrUsername, password);
  return {
    ok,
    email: ok ? process.env.ADMIN_EMAIL!.trim().toLowerCase() : null,
  };
}

export function verifyAdminCredentials(emailOrUsername: string, password: string): boolean {
  if (!isAdminAuthConfigured()) return false;
  const configuredEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const configuredUsername = configuredEmail.split("@")[0];
  const candidate = emailOrUsername.trim().toLowerCase();
  const emailOk =
    safeEqualString(candidate, configuredEmail) ||
    safeEqualString(candidate, configuredUsername);
  const passwordOk = verifyPassword(password);
  return emailOk && passwordOk;
}

function signPayload(payloadBase64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadBase64)
    .digest("base64url");
}

export interface AdminSessionPayload {
  email: string;
  role: "admin";
  exp: number;
  jti: string;
  rememberMe: boolean;
}

export function createSessionToken(
  email: string,
  rememberMe: boolean = false
): { token: string; maxAge: number } | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const maxAge = rememberMe
    ? REMEMBER_SESSION_TTL_SECONDS
    : STANDARD_SESSION_TTL_SECONDS;
  const exp = Math.floor(Date.now() / 1000) + maxAge;
  const payload: AdminSessionPayload = {
    email,
    role: "admin",
    exp,
    jti: crypto.randomBytes(16).toString("hex"),
    rememberMe,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64, secret);
  return { token: `${payloadB64}.${sig}`, maxAge };
}

export function verifySessionToken(
  token: string | undefined
): AdminSessionPayload | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<AdminSessionPayload>;
    if (
      typeof parsed?.email !== "string" ||
      parsed?.role !== "admin" ||
      typeof parsed?.exp !== "number" ||
      typeof parsed?.jti !== "string" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (revokedSessionIds.has(parsed.jti)) {
      return null;
    }
    return {
      email: parsed.email,
      role: "admin",
      exp: parsed.exp,
      jti: parsed.jti,
      rememberMe: Boolean(parsed.rememberMe),
    };
  } catch {
    return null;
  }
}

export function revokeSessionToken(token: string | undefined) {
  const verified = verifySessionToken(token);
  if (verified) {
    revokedSessionIds.set(verified.jti, verified.exp);
  }
}

export async function getAuthenticatedAdmin(): Promise<{
  email: string;
  role: "admin";
  exp: number;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifySessionToken(token);
  if (!verified || verified.role !== "admin") return null;
  return { email: verified.email, role: verified.role, exp: verified.exp };
}

export function buildAdminCookieOptions(maxAge: number = STANDARD_SESSION_TTL_SECONDS) {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
