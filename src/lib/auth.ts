import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "stepanov_edit_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getPasscode(): string {
  return process.env.FAMILY_EDIT_PASSCODE || "stepanov2017";
}

function getSecret(): string {
  return (
    process.env.EDIT_SESSION_SECRET ||
    "stepanov-local-dev-session-secret-change-in-prod"
  );
}

function signPayload(payload: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyPasscode(candidate: string): boolean {
  const expected = getPasscode().trim();
  const actual = candidate.trim();
  if (!expected || !actual) return false;
  return safeEqual(actual, expected);
}

export function createSessionToken(): string {
  const issuedAt = String(Date.now());
  const sig = signPayload(`family:${issuedAt}`);
  return `${issuedAt}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts)) return false;
  const ageMs = Date.now() - ts;
  if (ageMs < 0 || ageMs > SESSION_MAX_AGE_SECONDS * 1000) return false;
  const expectedSig = signPayload(`family:${issuedAt}`);
  return safeEqual(sig, expectedSig);
}

export async function isEditUnlocked(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
