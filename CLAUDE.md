@AGENTS.md

# The Archive — My Soulmate Website

A private website for my life partner's birthday: an exhibition-style visual archive of our photos, videos, and letters. Awwwards-level craft, mobile-first. She will most likely view it on an iPhone.

This is a personal gift project with a deadline. It is not a learning exercise or a roadmap milestone.

Visual direction canvas (source of truth for the look): https://claude.ai/artifact/6yLhWHQKyKk58eNeEfNLpi

The canvas predates the "photos and videos carry no text" decision. Where it shows plate labels, titles, table notes or captions, this file wins.

## How we work

- I'm Ariel. Be a direct, friendly partner. Get to the point, and lead with the answer, not hedges.
- **Role split:** Claude writes all the code, including the selectors in `src/lib/content.ts`. I plan, review every change, and have final say. Explain non-obvious code so I understand how it connects.
- **Personal content is mine:** I supply the photos (with their alt descriptions and which room they hang in), videos, letters, and any room wording. Once I hand them over, Claude adds the entries to `src/content/*.ts`.
- **Git is mine.** Never commit, push, or create branches, and don't offer to.
- Add comprehensive inline comments to finished code that explain *why* and how the pieces connect, not only what the code does. I think in systems.
- When explaining architecture or animation flow, diagrams (ASCII is fine) help.
- If a request is unclear, ask before building.
- **Never invent personal content:** memories, captions, letters, dates, places, names. Use `[bracketed]` placeholders until I provide the real thing.

## Visual direction: "The Archive"

The site is a catalogue, not a love-letter template. **Photos and videos carry no text:** no labels, titles, captions, dates, places, or numbers on or under any photo or video. Words live only in room markers, room headings, UI hints like "tap for sound", the letters, and Room II's line of place names (room-level backdrop type behind the whole collage, never tied to any one photo). Each photo and video still needs `alt` text for screen readers, which is never shown on screen. Food is the recurring thread, carried by Room I.

- **Rooms, not a timeline.** The order lives in `src/content/rooms.ts`:
  - 00 Overture: our names assemble letter by letter, then a plate-count loader runs. As the names and hairline fade out, a contact sheet of exactly 12 photos unmasks plate by plate, rippling out from the centre. Each photo is cropped to fill its cell, and the cells are separated by 6px ink lines: 3×4 on portrait screens, 6×2 on landscape. The sheet fills the whole screen on both, with no ink bands: rows and columns split the screen evenly, so the cells have no fixed ratio (about 3:4.6 on an iPhone, 3:5.6 on a 1440×900 desktop). Fixed 3:4 cells were dropped because they left ink above and below on phones and desktops alike. Square corners (a 4px radius was tried and removed). The names don't return; the grid is the end state. The photos are Overture-only (`src/content/overture.ts`, files in `src/assets/overture/`), separate from the plates and the plate count.
  - I At the Table (food): one long sideways row of all 13 plates at mixed sizes (every 3rd plate a small "side dish") and scattered heights (a hash of each id picks a lift off a shared table line, never the same as its neighbour). Scrolling down pins the room and scrubs the row sideways (1px down = 1px sideways, scrub lag 1), on desktop AND iPhone; the pin lasts about 4–5 screens on a phone. As each plate enters at the right edge it drifts in from 180px right / 24px low (24 = the window's bottom padding, so the drop isn't clipped) and settles by the time its left edge is halfway across (sine.out; 60px settling at 75% was barely visible) (`DRIFT_X`, `DRIFT_Y`, `SETTLE_AT`), driven by the row tween through `containerAnimation`, so it reverses on scroll up. Plates already on screen when the pin starts don't drift; the last plate's settle point is moved to its resting spot so it always lands. Under the row, "13 plates · scroll →" ("swipe →" for Reduce Motion on phones). Reduce Motion: no pin, no drift, a native swipe carousel. Files: `TableRoom.tsx` (sizes, scatter, server), `TableTrack.tsx` (pin, scrub, drift); each plate is a slot `<div>` (the row's direct child, the drift's trigger, never moved) around its image (the only thing that drifts). Never move the trigger itself: ScrollTrigger measures it with its transform, and the last plate then never settles and sits on the screen edge. (History: this row was Room I's first design. It was replaced by a sticky stack of tilted prints with ink shadows (pure CSS, ~10.8 screens; a variant "dealt" the prints in from the bottom corners, which looked weird), then brought back with the drift added, because the stack didn't feel right.)
  - II Elsewhere (travel): one layered collage (not one scene per trip). Photos overlap at 3 parallax depths (back, mid, front) and unmask once as they enter. All place names sit on one huge italic serif line behind the collage that drifts left as the photos rise. The names live in `src/content/elsewhere.ts`. Photo slots and depths are hand-tuned in `SLOTS` (`ElsewhereRoom.tsx`), and the motion lives in `ElsewhereParallax.tsx`.
  - Interlude, Moving Pictures (heading "My favorite *view*", US spelling on purpose): ONE video, Ariel's POV, an edit of the moments he filmed of her (what he sees when he's with her). It replaced a stack of five separate clips, which read like a feed. The edit is vertical 9:16, H.264, ≤1080p, about 60s (90s max), with no burned-in text (titles, dates, captions); its poster is an exact frame grab. Content is one `movingPicture` object in `src/content/movingPictures.ts`, read directly by `page.tsx` with no selector (like the letter). Files: `public/videos/pov.mp4` (80s) and `src/assets/posters/pov.jpg`. As the room arrives, the page background fades paper → Night, then back to paper as the room leaves. The fade animates `<body>`, because `layout.tsx` gives the body `bg-paper` and the body paints over `<html>`. The video is one screen tall (on desktop full height, centred on Night; on phones it fills the screen). It scrolls in fully closed (`EYE_CLOSED`, a centred `ellipse(45% 0%)`, so only Night shows; 45% rather than 50% keeps the eye's corners just inside the frame, an almond start; a visible starting band read as a rectangle, not eyes), and once it's centred the ellipse opens to `EYE_OPEN` (`ellipse(72% 72%)`, just past the 70.7% that covers the corners; any bigger and expo.out would hide the curve within ~0.24s) by itself: curved lids, corners filling in last, like eyes opening (timed, 1.6s, plays once; no pin; `MovingPicturesExpand.tsx`). Playback (`MovingPicturesPlayer.tsx`): it autoplays muted and loops while ≥50% on screen, with one sticky "Tap for sound" button (the sound matters: music or real audio); leaving the room pauses and re-mutes it. It's the archive's only video.
  - III Ordinary Days: a grid of every ordinary day, built to hold MANY photos. Same-size 4:5 cells, each photo cropped to fill its cell, with wide, even paper gaps: 3 columns on phones (40px gaps), 6 on desktop (32px on tablets, growing to 80px on wide screens). Keep the photos small and the whitespace generous; shrink photos before tightening gaps. Each cell unmasks once as it scrolls in, a whole row at a time, with no stagger or ripple (the Overture owns that move). Desktop hover zooms the photo to 105% inside its cell. Tapping a cell opens the photo full-size in the shared `PhotoViewer` (see below). Reduce Motion is static. Files: `OrdinaryDaysRoom.tsx` (grid, server), `OrdinaryDaysReveal.tsx` (reveal), `OrdinaryDaysGallery.tsx` (tap → viewer). (Dropped along the way: a title index, a sticky "stack of prints" (it moved to Room I, and was later dropped there too), and a quiet single column that looked too much like Room II.)
    - **`PhotoViewer`** (`src/components/PhotoViewer.tsx`, shared): a native `<dialog>` opened with `showModal()` (focus trap, Escape, inert page for free). Paper fades in, then the photo unmasks from a cell-sized window in its centre to the whole photo; closing reverses it. Swipe, arrow keys or the ← → buttons flip to the next/previous photo (wraps around, wiped in by a mask). Tap anywhere or "Close" settles back, and focus returns to the cell of the last photo viewed. No counter: "3 / 8" would be numbers on a photo. While open, `<html>` gets `overflow: hidden` and the dialog has `data-lenis-prevent`. Reduce Motion gets plain fades; swipe and arrows still work.
  - IV In Writing (heading "For every *little* thing", taken from the letter; the room id stays `letters`): one long letter in large Instrument Serif (about 28px on phones, 40px on desktop), a narrow 30ch column, signed in mono underneath (no title, no date). It flows, with no pin: a long letter can't fit one iPhone screen, so a pin would cut off its ending. Every word starts in the light `unread` grey (`#8D8A83`, lighter than graphite so the inking is clearly visible, still AA for large text) and turns to ink as it crosses a reading line 65% down the screen. It's one scrubbed tween with a stagger over all the words, driven by one ScrollTrigger for the whole letter, so scrolling back up un-inks them. Screen readers read whole paragraphs (SplitText `aria: "auto"`). Reduce Motion shows the letter in ink, static. Files: `LettersRoom.tsx` (text, server), `LettersInk.tsx` (inking); content in `src/content/letters.ts`.
  - Appendix, Our Photo Wall (heading "Every *last* one"; room id `wall`): every photo in the archive at once, the last room, right after Room IV. It sits on paper like the other photo rooms (no Night: Night belongs to the Interlude's video). All plates plus the 12 Overture photos (98 today), gathered by `getWallPlates()` (Overture ids get an `overture-` prefix so ids stay unique). A 75svh stage, edge to edge on paper, is a window onto a much bigger canvas (340vw wide on phones, 160vw on desktop; height grows with the photo count via `AREA_PER_PRINT`, so more photos make the wall taller, never more crowded). Drag anywhere inside the stage to wander (`Draggable` x,y with inertia, bounded so no empty edge shows); swipes on the paper above and below still scroll the page, which is why the stage is 75svh and not a full screen. Mouse wheel always scrolls the page. Tapping a photo does nothing: the Wall is for wandering, which keeps it distinct from Room III's tap-to-open grid. Placement is server-side, no grid: seeded shuffle, sizes chosen by area so tall 9:16 photos don't tower, biggest first, then best-candidate scatter (200 tries per print, keep the spot with the most clear space). Prints are never cropped and don't overlap (tested on the real photos at 86, 110 and 150 photos, and rechecked on the current 98); adding a photo reshuffles the whole wall. Fixed in the middle of the stage, never dragged and `pointer-events-none`, sits the line "The archive is *still open*." in ink on a soft paper glow, always on one line (`whitespace-nowrap`, `clamp(24px, 7vw, 56px)`: about 27px on an iPhone, 56px max on desktop). Under the stage, "drag to wander" and the mono colophon "Catalogued by Ariel, for Ivana · December 17, 2026" are the last words on the page. The colophon is also one line: 12px on desktop, `min(10px, (100vw − 2rem) / 34)` on phones so it never wraps or overflows (it needs the trailing `!` because `.label` sits in the same utilities layer and would otherwise win). Arrival: the stage unmasks once (blind raise, `top 85%`), and the line fades in from 0.6s (`LINE_AT`, opacity only). Reduce Motion: no unmask, line visible, still draggable but no inertia. Files: `WallRoom.tsx` (placement, stage, server), `WallReveal.tsx` (arrival), `WallDrag.tsx` (drag); words in `src/content/wall.ts`, read directly by `page.tsx`. (No tap-to-open, so it doesn't repeat Room III.)
- **Palette** (tokens in `globals.css`): paper `#F2F1ED`, ink `#161513`, graphite `#6B6963` (labels, AA for small text), unread `#8D8A83` (the letter's not-yet-read words only: AA for large text, never for small text), chili `#B8381C` (used sparingly: room markers and small accents), night `#0F0F0E` (Moving Pictures only). Colour comes from the photos, not the UI.
- **Type:**
  - Instrument Serif for display headings. Use `*word*` in a heading to italicise the emotional word.
  - Inter Tight for body text.
  - JetBrains Mono for small UI labels (room markers, hints, buttons), via the `.label` utility.
- **Avoid:** hearts, pink gradients, timelines, script fonts, and hero + feature-card layouts.

## Motion rules

- **Reveal, don't fly.** Photos uncover through clip-path masks; nothing slides in from far away.
  - Exception: Room I's row has no mask; its plates arrive by the sideways scrub and a short drift (see the next rule).
- **One move per screen.** If a section pins, nothing else animates inside it.
  - Exception: Room I's drift-in. It rides the pin's own scroll (`containerAnimation`), so it reads as part of the slide, not a second move. It only trails its spot from the screen edge; it never crosses the screen on its own.
- **Never pin a child of a flex container.** GSAP silently turns off pin spacing when the pinned element's parent is `display: flex`, so the content below scrolls over the pin. Use a block parent with margins (e.g. `space-y-*`) instead.
- **Slow and heavy.** Default ease is `expo.out` at 1.2–1.6s (set in `lib/gsap.ts`); the CSS twin is `ease-archive`. Lenis lerp is 0.08.
- **Reduced motion** gets the same rooms, static. Check with `gsap.matchMedia()` and the shared `MQ` queries in `lib/motion.ts`.
  - Exception: Moving Pictures never autoplays. The sound button becomes "Tap to play" / "Pause", and a tapped video plays with sound (`MovingPicturesPlayer.tsx`).
  - Exception: the Overture crossfades. The names and plate count hold, then fade out as the grid fades in (opacity only, nothing moves), so the names are never skipped (`OvertureIntro.tsx`).
  - The Overture's names fade with `opacity`, never `autoAlpha`. Visibility hidden would drop the `<h1>` (the section's label) from the accessibility tree.

## Mobile rules (iPhone is the primary device)

- **Same experience, translated to touch.** The phone gets the same choreography and interactions as desktop, never a reduced version. A hover effect becomes press-and-hold rather than being dropped; a scroll-driven move stays scroll-driven.
- **Testing:** Ariel has no iPhone (Ivana does). He tests on Chrome on Android and in Chrome DevTools' mobile view, and neither catches Safari-only behaviour (momentum, scroll anchoring, autoplay and sound rules). Prefer approaches that are safe on iOS without a device (CSS and standard APIs over scroll-position tricks), and flag anything whose risk only shows up on Safari.
- Lenis is OFF on touch; use native iOS momentum.
- Pins last at most one screen. Horizontal scrubs become CSS scroll-snap swipe carousels with the next item peeking.
  - Exception: Room I's pinned sideways scrub stays a scrub on phones (not a swipe carousel) and lasts about 4–5 screens, a deliberate choice (same experience as desktop); every plate added makes it longer. Only Reduce Motion gets the swipe carousel.
- Parallax runs at about 40% strength (`PARALLAX_STRENGTH`).
- Hover effects become press-and-hold on touch (hold to see the effect, release to settle back). Tap is for things that open something (e.g. Room III's full-size photo), with tap targets of at least 44px.
  - The Overture grid is the first press-and-hold. On desktop, hovering a plate zooms it to 105% inside its cell and dims the other plates to 35% (gated by `@media (hover: hover)`, `OvertureGrid.tsx`). On touch, holding a plate for 150ms zooms it to 110% and dims the others to 35%; lifting the finger settles it back, and starting a scroll cancels it (`OverturePress.tsx` sets `data-pressed` on the held cell). The iOS long-press callout is turned off on the sheet.
- Use `svh` units (`.h-screen-stable`), never `100vh`. `ScrollTrigger.config({ ignoreMobileResize: true })` is already set.
- No horizontal overflow, ever.
- Vertical (9:16) videos stay vertical and full-bleed on phones. Show the poster first and lazy-load the video.
- No room index, on any screen. The archive is meant to be walked in order, once: the choreography (Overture, the sliding row of plates, the Night fades, the inking letter) depends on scrolling into each room in sequence, and an index would invite jumping to the end. (A desktop corner list, `CatalogueIndex`, existed and was removed; a mobile bottom sheet was planned and dropped.)

## Architecture

```
src/content/*.ts      raw data                 — types in content/types.ts = the contract
      │
src/lib/content.ts    selectors                — orientation, by-room, count
      │
src/app/page.tsx      Server Component         — walks rooms[], passes plain data down
      │
src/components/rooms/ room components          — render + purely visual choices (sizes, scatter)
```

- **Who computes what:** selectors own values derived from the content (orientation, by-room, count). Rooms own purely visual choices, like Room I's plate sizes and scatter in `TableRoom.tsx`. Don't move those into the selectors; they're design decisions, not facts about a photo.
- Import GSAP only from `@/lib/gsap`, which registers ScrollTrigger, SplitText, Draggable, InertiaPlugin (the Wall's drag and glide; both ship inside the `gsap` package), and useGSAP. Use the `useGSAP` hook with a scope ref for cleanup.
- Keep client components small. Only animated parts get `"use client"`; the rest stay Server Components.
- Photos are static imports from `src/assets/plates/`, which gives automatic sizes and a blur placeholder, rendered with `next/image`. Videos go in `public/videos/`, with posters in `src/assets/posters/`.
- Fonts are self-hosted through `next/font/local` (`src/app/fonts.ts`). Don't switch to `next/font/google`.
- Every image and video needs `alt` text. Use real `<button>`/`<a>` elements, keep visible focus, and meet AA contrast.
- Prefer CSS/Tailwind for static layout and GSAP for scroll choreography. Don't add animation libraries beyond GSAP and Lenis.
- Images: `next.config.ts` sets `images.formats: ["image/avif", "image/webp"]`. iPhones get AVIF (about 34% smaller than WebP on our photos). AVIF is slow to encode the first time each photo is requested, so after each deploy, scroll the whole site once before she opens it, to warm the cache.

## Hosting and privacy

The site is private: only Ariel and her get in, with one shared passcode. It's hosted on **Vercel** (free Hobby plan, default `.vercel.app` address). Vercel's built-in password protection for production is a paid add-on, so the gate is our own code:

```
request ─► src/proxy.ts (runs before every request)
             ├─ /unlock, /api/unlock, /_next/static/*  → always open
             ├─ valid "archive-access" cookie          → through
             └─ else: page → 307 to /unlock · resized photo / video → 401
<form> on /unlock ─► POST /api/unlock ─► right? → set cookie, 303 to /
                                          └─ wrong → wait 1s, 303 to /unlock?wrong=1
```

- **The passcode lives only in the `SITE_PASSCODE` env var**: `.env.local` locally (gitignored), Project Settings → Environment Variables on Vercel. It's never in the code, and Claude never reads `.env.local`. If it isn't set, the site fails closed: everything stays locked.
- **`src/lib/access.ts`** holds the shared rules. The cookie stores an HMAC token of the passcode, not the passcode. Comparisons are constant-time. Input is trimmed and case-insensitive (the iPhone keyboard capitalises the first letter). The cookie is httpOnly, Secure in production (off in dev so testing over LAN http works), `sameSite: lax`, and lasts 400 days. Changing `SITE_PASSCODE` locks everyone out; bumping `"the-archive:v1"` does the same without changing the passcode.
- **`src/proxy.ts`** (Next 16's renamed `middleware.ts`, Node runtime). Its matcher covers everything except `/_next/static/` and the favicon. **Don't gate `/_next/static/media/`**, even though the original photos live there: Next's image optimizer (and Vercel's) fetches originals with a cookieless internal request (`fetchInternalImage`, `headers: {}`), so gating them makes every resized photo 401 even after unlocking. They stay private in practice because every URL carries a random content hash and appears only in the gated page, never in the public JS/CSS (checked). The bundles hold no private text either.
- **`src/app/api/unlock/route.ts`**: a POST-only form endpoint (GET → 405). It answers with 303 redirects, so a refresh never re-submits.
- **`src/app/unlock/page.tsx`**: the passcode screen, and the only page a stranger can see, so it carries nothing personal: mono "Private archive", serif "Enter the *archive*", one password field, a 44px "Enter" button. It's a plain `<form method="post">` (no JS needed). The input is 18px so iOS doesn't zoom, with autocapitalise and autocorrect off, and `autoComplete="current-password"` so her Keychain can save it. Only the "Not quite. Try again." hint reads `searchParams`, inside `<Suspense>`, so the page stays a prerendered shell (`◐` in the build output).
- `noindex`: the root layout sets `robots: { index: false, follow: false }`.
- **Deploy checklist:** push → import the repo on Vercel → add `SITE_PASSCODE` → deploy → unlock and scroll the whole site once (warms AVIF) → send her the link and the passcode.

## Status

- [x] Visual direction approved
- [x] Foundation: tokens, fonts, Lenis ↔ ScrollTrigger sync, types, room skeleton
- [x] Selectors in `src/lib/content.ts`
- [x] Room I plates: 13 real photos (`food-date-pics-1` … `13`, second set, replacing the first), in final order, one shared alt text (generated from the `tablePhotos` list in `plates.ts`, like Room III)
- [x] Room I, At the Table: pinned sideways row of mixed-size, scattered plates with a drift-in as each enters; Reduce Motion is a swipe carousel (`TableRoom.tsx`, `TableTrack.tsx`; replaced the sticky stack of prints)
- [x] The Wall's shuffle hash (`WallRoom.tsx`) is plain djb2, left unmixed on purpose: simulated on the real photos (86, then 98) it shows no room clumping, and changing it would reshuffle a layout that has no overlaps
- [x] Overture: names assemble, plate-count loader, 12-plate contact sheet with a centre-out cascade; Reduce Motion crossfade (`OvertureRoom.tsx`, `OvertureGrid.tsx`, `OvertureIntro.tsx`)
- [x] Overture photos: 12 real photos with alt text, in final order (second set, replacing the first: `erickas-debut` … `hs-days`). Photos that aren't 3:4 are cropped centred; a plate's `focus` (CSS `object-position`) moves the crop when the centre cuts a face (`pogi-selfie` 9:16 → `50% 20%`, `with-pets` 4:3 → `80% 50%`)
- [x] Overture press-and-hold on touch: the phone twin of the desktop hover spotlight (`OverturePress.tsx`)
- [x] Room II, Elsewhere: layered collage, 3-depth parallax, mask reveal, drifting place-name line; Reduce Motion is static (`ElsewhereRoom.tsx`, `ElsewhereParallax.tsx`)
- [x] Elsewhere photos: 31 real photos (second set, replacing the first), in final order: Bantayan (`bantayan-pics-1` … `19`, no 13 or 14), then Cebu (`cebu-pics-1` … `10`), then Macrohon (`macrohon-pics-1` … `4`). One alt text per place ("Me and my soulmate at Bantayan", etc.), generated from the `elsewherePlaces` list in `plates.ts`; ids are written out (not built from position) because of the Bantayan gap. The SLOTS pattern repeats, so on a phone the room is about 8–9 screens tall
- [x] Elsewhere place names: Bantayan, San Joaquin, Cebu City
- [x] Moving Pictures: one video, eye-open ellipse, Night fade, autoplay muted + loop with tap for sound; Reduce Motion is tap to play (`MovingPicturesRoom.tsx`, `MovingPicturesExpand.tsx`, `MovingPicturesPlayer.tsx`)
- [x] Moving Pictures video: `pov.mp4` (80s), poster `pov.jpg`, alt "Clips of Ivana from our dates"
- [x] Moving Pictures file size: `pov.mp4` re-exported as H.264, 720×1280, ~2.3 Mbps, 23 MB (was 230 MB HEVC, over GitHub's 100 MB limit)
- [x] Old Interlude clips deleted (`boat`, `chowking`, `gerrys-date`, `kfc`, `mcdonalds`, `ukay-ukay`, videos and posters)
- [x] Moving Pictures wording: name "Moving Pictures" (kept), heading "My favorite *view*"
- [x] Room III, Ordinary Days: 4:5 grid (3 / 6 columns, wide gaps), row reveals, tap to open in the shared `PhotoViewer` with swipe/arrows; Reduce Motion is static (`OrdinaryDaysRoom.tsx`, `OrdinaryDaysReveal.tsx`, `OrdinaryDaysGallery.tsx`, `PhotoViewer.tsx`)
- [x] Ordinary Days photos: 42 real photos (`ordinary-days-pic1` … `pic42`), in final order, one shared alt text (generated from the `ordinaryDaysPhotos` list in `plates.ts`)
- [x] Room IV, In Writing: flowing letter, words go unread → ink on scroll, mono signature (starts graphite: it's small text); Reduce Motion is static ink (`LettersRoom.tsx`, `LettersInk.tsx`)
- [x] Letter text: the real letter (10 paragraphs, "Lablab," … "Stay with me…"), signed "— Ariel", curly apostrophes
- [x] Appendix, Our Photo Wall: every photo (plates + Overture), on paper, best-candidate scatter, drag to wander, one-time unmask, "The archive is *still open*." line, colophon; Reduce Motion is static but draggable (`WallRoom.tsx`, `WallReveal.tsx`, `WallDrag.tsx`)
- [x] Appendix wording: name "Our Photo Wall", heading "Every *last* one", colophon "Catalogued by Ariel, for Ivana · December 17, 2026"
- [x] Room index removed on every screen (desktop corner list deleted; mobile bottom sheet dropped)
- [x] Performance audit (measured before the latest room changes; re-run before deploy): static page (57KB gzipped HTML), ~255KB gzipped JS, 6KB CSS, fonts fetched only when used, the 12 Overture photos preloaded and everything else lazy, videos `preload="none"` until a screen before. Nothing heavy except the videos.
- [x] AVIF images (`next.config.ts`)
- [x] Passcode gate: proxy, unlock endpoint, passcode screen (see Hosting and privacy)
- [ ] Deploy to Vercel with `SITE_PASSCODE`, then Lighthouse (Mobile) on the live URL and a real-iPhone check. **On hold:** Ariel is polishing the photo and video selection first. Don't raise deploying until he says the content is final.
- [ ] Re-encode the final clip to ~2 Mbps H.264 with ffmpeg (about 40% smaller). Deferred until the video is final; ffmpeg isn't installed yet.