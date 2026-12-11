/**
 * POST /api/unlock — checks the passcode and, if it's right, sets the
 * access cookie that proxy.ts looks for.
 *
 * It's a plain form endpoint: the passcode screen (step 3) is an ordinary
 * <form method="post" action="/api/unlock">, so it works even before any
 * JavaScript has loaded. Both outcomes answer with a redirect, so the
 * browser always lands back on a real page:
 *
 *   right passcode → 303 to "/"               + Set-Cookie archive-access
 *   wrong / empty  → 303 to "/unlock?wrong=1" (after a 1s pause)
 *
 * 303 "See Other" (not 302/307) tells the browser to follow up with a GET,
 * so refreshing the archive afterwards never re-submits the form.
 *
 * Only POST is exported: a GET to this URL gets Next's automatic 405.
 */
import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, isCorrectPasscode } from "@/lib/access";

/**
 * Pause before answering a wrong passcode. She won't notice one second;
 * anyone trying passcodes automatically is slowed to one guess a second
 * per connection. It isn't a real rate limit (a serverless function keeps
 * no memory between requests), but it's proportionate for a shared
 * passcode on a gift site.
 */
const WRONG_DELAY_MS = 1000;

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const attempt = form.get("passcode");

  // formData values can be files as well as strings; only a string can
  // be a passcode.
  if (typeof attempt !== "string" || !isCorrectPasscode(attempt)) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_DELAY_MS));
    return NextResponse.redirect(new URL("/unlock?wrong=1", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/", request.url), 303);

  // isCorrectPasscode() returning true means a passcode is set, so
  // accessToken() can't be null here; the `?? ""` only satisfies TypeScript.
  response.cookies.set(ACCESS_COOKIE, accessToken() ?? "", {
    // Not readable from JavaScript, so no script on the page can ever
    // copy it.
    httpOnly: true,
    // HTTPS only in production (Vercel is always HTTPS). Off in dev,
    // because testing from the iPhone over Wi-Fi uses plain http://
    // 192.168.x.x, where a Secure cookie would silently never be saved.
    secure: process.env.NODE_ENV === "production",
    // Sent on normal navigation (opening the link from Messenger, say),
    // but not on cross-site form posts: the standard safe default.
    sameSite: "lax",
    // Valid for the whole site: pages, photos and videos.
    path: "/",
    maxAge: ACCESS_MAX_AGE,
  });

  return response;
}
