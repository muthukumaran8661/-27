import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "aathirai27_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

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

function verifyPassword(inputPassword: string): boolean {
  const storedHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (storedHash && storedHash.includes(":")) {
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;
    const derived = crypto.scryptSync(inputPassword, salt, 64);
    const expected = Buffer.from(keyHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  const plainPassword = process.env.ADMIN_PASSWORD;
  if (!plainPassword) return false;
  const salt = crypto.createHash("sha256").update("aathirai27-auth").digest("hex").slice(0, 16);
  const derivedInput = crypto.scryptSync(inputPassword, salt, 32);
  const derivedStored = crypto.scryptSync(plainPassword, salt, 32);
  return crypto.timingSafeEqual(derivedInput, derivedStored);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  if (!isAdminAuthConfigured()) return false;
  const configuredEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const emailOk = safeEqualString(email.trim().toLowerCase(), configuredEmail);
  const passwordOk = verifyPassword(password);
  return emailOk && passwordOk;
}

function signPayload(payloadBase64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadBase64).digest("base64url");
}

export function createSessionToken(email: string): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = JSON.stringify({ email, exp, nonce: crypto.randomBytes(8).toString("hex") });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): { email: string; exp: number } | null {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64, secret);
  if (!safeEqualString(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    if (
      typeof parsed?.email !== "string" ||
      typeof parsed?.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { email: parsed.email, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  return { email: verified.email };
}

export function buildAdminCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
