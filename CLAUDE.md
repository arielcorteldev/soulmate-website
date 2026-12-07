@AGENTS.md

# The Archive — My Soulmate Website

A private website for my life partner's birthday: an exhibition-style visual archive of our photos, videos, and letters. Awwwards-level craft, mobile-first. She will most likely view it on an iPhone.

This is a personal gift project with a deadline. It is not a learning exercise or a roadmap milestone.

Visual direction canvas (source of truth for the look): https://claude.ai/artifact/6yLhWHQKyKk58eNeEfNLpi

## How we work

- I'm Ariel. Be a direct, friendly partner. Get to the point, and lead with the answer, not hedges.
- **Role split:** Claude writes all the code, including the selectors in `src/lib/content.ts`. I plan, review every change, and have final say. Explain non-obvious code so I understand how it connects.
- **Personal content is mine:** I supply the photos, videos, and all personal text (captions, dates, places, table notes, letters). Once I hand them over, Claude adds the entries to `src/content/*.ts`.
- **Git is mine.** Never commit, push, or create branches, and don't offer to.
- Add comprehensive inline comments to finished code that explain *why* and how the pieces connect, not only what the code does. I think in systems.
- When explaining architecture or animation flow, diagrams (ASCII is fine) help.
- If a request is unclear, ask before building.
- **Never invent personal content:** memories, captions, letters, dates, places, names. Use `[bracketed]` placeholders until I provide the real thing.

## Visual direction: "The Archive"

The site is a catalogue, not a love-letter template. Each photo is a numbered **plate** labelled `No. · date · place`, plus a **table note** saying what we ate. Food is the recurring thread.

- **Rooms, not a timeline.** The order lives in `src/content/rooms.ts`:
  - 00 Overture: our names assemble letter by letter, a plate-count loader, then a slit mask opens onto the first full-bleed photo.
  - I At the Table (food): pinned section with a horizontal scrub track of mixed-size plates; table notes in chili.
  - II Elsewhere (travel): overlapping photos at 3 parallax depths, with the place name huge in serif behind them, drifting the opposite way.
  - Interlude, Moving Pictures: the background turns Night, and a small frame expands to full-bleed video via clip-path. Muted autoplay; tap for sound.
  - III Ordinary Days: a lowercase title index (Diane Desclaux style). The photo follows the cursor on desktop; tapping expands it inline on mobile.
  - IV Letters: one letter pinned per screen; words go from graphite to ink as you scroll.
  - Coda, The Wall: a drag-anywhere wall of every plate (garcy style), tap to open. The page ends with the archive left open.
- **Palette** (tokens in `globals.css`): paper `#F2F1ED`, ink `#161513`, graphite `#6B6963`, chili `#B8381C` (food thread only, used sparingly), night `#0F0F0E` (Moving Pictures only). Colour comes from the photos, not the UI.
- **Type:**
  - Instrument Serif for display headings. Use `*word*` in a heading to italicise the emotional word.
  - Inter Tight for body text.
  - JetBrains Mono for labels, via the `.label` utility.
- **Avoid:** hearts, pink gradients, timelines, script fonts, and hero + feature-card layouts.

## Motion rules

- **Reveal, don't fly.** Photos uncover through clip-path masks; nothing slides in from far away.
- **One move per screen.** If a section pins, nothing else animates inside it.
- **Slow and heavy.** Default ease is `expo.out` at 1.2–1.6s (set in `lib/gsap.ts`); the CSS twin is `ease-archive`. Lenis lerp is 0.08.
- **Reduced motion** gets the same rooms, static. Check with `gsap.matchMedia()` and the shared `MQ` queries in `lib/motion.ts`.

## Mobile rules (iPhone is the primary device)

- Lenis is OFF on touch; use native iOS momentum.
- Pins last at most one screen. Horizontal scrubs become CSS scroll-snap swipe carousels with the next item peeking.
- Parallax runs at about 40% strength (`PARALLAX_STRENGTH`).
- Hover interactions become tap-to-expand, with tap targets of at least 44px.
- Use `svh` units (`.h-screen-stable`), never `100vh`. `ScrollTrigger.config({ ignoreMobileResize: true })` is already set.
- No horizontal overflow, ever.
- Vertical (9:16) videos stay vertical and full-bleed on phones. Show the poster first and lazy-load the video.
- The room index becomes a bottom sheet on mobile (not built yet).

## Architecture

```
src/content/*.ts      raw data                 — types in content/types.ts = the contract
      │
src/lib/content.ts    selectors                — numbering "001", labels, orientation, by-room
      │
src/app/page.tsx      Server Component         — walks rooms[], passes plain data down
      │
src/components/rooms/ room components          — render only; never compute numbers/labels
```

- Import GSAP only from `@/lib/gsap`, which registers ScrollTrigger, SplitText, and useGSAP. Use the `useGSAP` hook with a scope ref for cleanup.
- Keep client components small. Only animated parts get `"use client"`; the rest stay Server Components.
- Photos are static imports from `src/assets/plates/`, which gives automatic sizes and a blur placeholder, rendered with `next/image`. Videos go in `public/videos/`, with posters in `src/assets/posters/`.
- Fonts are self-hosted through `next/font/local` (`src/app/fonts.ts`). Don't switch to `next/font/google`.
- Every image and video needs `alt` text. Use real `<button>`/`<a>` elements, keep visible focus, and meet AA contrast.
- Prefer CSS/Tailwind for static layout and GSAP for scroll choreography. Don't add animation libraries beyond GSAP and Lenis.

## Status

- [x] Visual direction approved
- [x] Foundation: tokens, fonts, Lenis ↔ ScrollTrigger sync, types, room skeleton
- [ ] Implement the selectors in `src/lib/content.ts` (specs are in the stub comments), and remove the "YOUR SLICE" / `TODO(Ariel)` wording from `src/lib/content.ts` and the `src/content/*.ts` file headers
- [ ] Add the first real plates once I provide photos and details
- [ ] Room I, At the Table
- [ ] Remaining rooms: Overture, Elsewhere, Moving Pictures, Ordinary Days, Letters, The Wall
- [ ] Mobile bottom-sheet index
- [ ] Performance pass (image sizes, video weight, Lighthouse on iPhone)