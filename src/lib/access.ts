/**
 * access.ts — the passcode gate's shared rules, used by two files:
 *
 *   src/proxy.ts               checks the cookie on EVERY request
 *   src/app/api/unlock/route.ts checks the passcode, then sets the cookie
 *
 * Keeping both halves here means they can't drift apart: the token the
 * unlock route writes is, by construction, the token the proxy expects.
 *
 * The flow:
 *
 *   her passcode ──► unlock route ──► matches SITE_PASSCODE?
 *                                        │ yes
 *                                        ▼
 *                     cookie "archive-access" = accessToken()
 *                                        │
 *   every later request ──► proxy ──► cookie === accessToken()? → let through
 *
 * Why the cookie holds a TOKEN, not the passcode:
 * the cookie sits on her phone, readable in the browser's storage. So it
 * stores an HMAC: a fingerprint of the passcode made with a one-way hash.
 * It proves she knew the passcode without containing it. And because it's
 * derived from the passcode, changing SITE_PASSCODE on Vercel makes every
 * old cookie stop matching: that's how you'd lock everyone out again.
 *
 * Server-only: this reads a secret env var and uses node:crypto. It must
 * never be imported by a "use client" file.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

/** The cookie's name. Not secret; the value is what matters. */
export const ACCESS_COOKIE = "archive-access";

/**
 * How long the cookie lasts: 400 days, the most browsers allow. She types
 * the passcode once on her iPhone and stays in.
 */
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 400;

/**
 * Tidy what was typed before comparing: trim stray spaces, and ignore
 * case. iPhone keyboards capitalise the first letter on their own, so
 * without this "Lablab" vs "lablab" would lock her out for no real reason.
 */
function normalise(passcode: string): string {
  return passcode.trim().toLowerCase();
}

/**
 * The passcode, read from the environment at request time (never written
 * in the code). Locally it comes from .env.local (gitignored); on Vercel,
 * from Project Settings → Environment Variables.
 *
 * Returns null if it isn't set, and the callers treat null as LOCKED
 * ("fail closed"): a missing setting should never mean an open site.
 */
function sitePasscode(): string | null {
  const value = process.env.SITE_PASSCODE;
  if (!value || !normalise(value)) {
    console.error("SITE_PASSCODE is not set: the archive stays locked.");
    return null;
  }
  return normalise(value);
}

/**
 * HMAC-SHA256 of a fixed message, keyed with the passcode, as hex.
 *
 * Same passcode in → same 64-character token out, every time. A different
 * passcode gives a completely different token, and the token can't be
 * turned back into the passcode. The "v1" lets us invalidate every cookie
 * on purpose later (bump it to "v2") without changing the passcode.
 */
function tokenFor(passcode: string): string {
  return createHmac("sha256", passcode).update("the-archive:v1").digest("hex");
}

/**
 * Compare two strings in constant time.
 *
 * A plain `a === b` stops at the first different character, so it answers
 * slightly faster the less of the string matches. timingSafeEqual always
 * looks at every byte, so response timing leaks nothing. It needs equal
 * lengths, so a length mismatch is a plain "no" first (lengths aren't
 * secret: every token is 64 characters).
 */
function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** The cookie value that grants access, or null if no passcode is set. */
export function accessToken(): string | null {
  const passcode = sitePasscode();
  return passcode ? tokenFor(passcode) : null;
}

/** Used by the proxy: does this cookie value grant access? */
export function hasAccess(cookieValue: string | undefined): boolean {
  const expected = accessToken();
  if (!expected || !cookieValue) return false;
  return safeEqual(cookieValue, expected);
}

/**
 * Used by the unlock route: is this the right passcode?
 *
 * It compares the two TOKENS rather than the raw strings: tokens always
 * have the same length, which is what safeEqual needs, and it means the
 * typed passcode and the real one are never compared directly.
 */
export function isCorrectPasscode(attempt: string): boolean {
  const expected = accessToken();
  if (!expected || !normalise(attempt)) return false;
  return safeEqual(tokenFor(normalise(attempt)), expected);
}
