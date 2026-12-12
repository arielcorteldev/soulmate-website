/**
 * proxy.ts — the passcode gate. Runs BEFORE every matched request.
 *
 * (Next 16 renamed `middleware.ts` to `proxy.ts`; same idea. It runs on
 * the Node.js runtime by default, which is why access.ts can use
 * node:crypto.)
 *
 * Every request ends up in one of three places:
 *
 *   ┌─ always allowed ──────────────────────────────────────────────┐
 *   │ /unlock (the passcode screen), /api/unlock (checks it), and   │
 *   │ everything under /_next/static/ (see the matcher at the end   │
 *   │ for why that's safe)                                          │
 *   └───────────────────────────────────────────────────────────────┘
 *   ┌─ has a valid cookie ──► through to the archive ───────────────┐
 *   └───────────────────────────────────────────────────────────────┘
 *   ┌─ no valid cookie ─────────────────────────────────────────────┐
 *   │ a page        → redirected to /unlock                         │
 *   │ a photo/video → 401, so a copied direct link shows nothing    │
 *   └───────────────────────────────────────────────────────────────┘
 *
 * Why gate the videos and resized photos too, not just the page: the
 * videos live at guessable URLs (/videos/pov.mp4), so gating only "/"
 * would leave every clip open to anyone who tried a name.
 */
import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access";

/** Paths that must work BEFORE she has unlocked. */
const OPEN_PATHS = new Set(["/unlock", "/api/unlock"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The passcode screen and its endpoint are always reachable, or no one
  // could ever unlock.
  if (OPEN_PATHS.has(pathname)) return NextResponse.next();

  // Unlocked: carry on to whatever was asked for.
  if (hasAccess(request.cookies.get(ACCESS_COOKIE)?.value)) return NextResponse.next();

  // Locked. Files (resized photos, videos) get a bare 401: there's no
  // page to send a browser to from inside an <img> or <video>.
  const isFile =
    pathname.startsWith("/_next/") || pathname.startsWith("/videos/") || /\.[a-z0-9]+$/i.test(pathname);
  if (isFile) return new NextResponse(null, { status: 401 });

  // Locked page: send her to the passcode screen. (Step 3 builds it; until
  // then this redirect lands on a 404.)
  return NextResponse.redirect(new URL("/unlock", request.url));
}

export const config = {
  // Which requests run the proxy: everything EXCEPT /_next/static/… and
  // the favicon. Pages, /_next/image (resized photos) and /videos/ are
  // all covered.
  //
  // Why /_next/static/ is left open, including the original photos in
  // /_next/static/media/:
  //
  //   1. It has to be. When Next resizes a photo, it fetches the original
  //      from /_next/static/media/ with an internal request that carries
  //      NO cookies (fetchInternalImage builds it with `headers: {}`;
  //      Vercel's image service does the same). Gating that folder made
  //      every resized photo fail with 401 even after unlocking.
  //   2. It's still private in practice. Every original's URL carries a
  //      random content hash (beach-photo.07n_8n0g2s39r.jpg), so it can't
  //      be guessed, and the URLs are written ONLY into the gated page:
  //      none appear in the public JS/CSS bundles (checked). You can't
  //      find one without unlocking first.
  //   3. The rest of the folder is the site's JS, CSS and fonts, which the
  //      passcode screen needs, and which hold no private content (checked:
  //      no letter text, names or places in the bundles).
  //
  // Matchers must be plain constants: Next reads them at build time.
  matcher: ["/((?!_next/static|favicon.ico).*)"],
};
