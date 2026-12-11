# The Archive — My Soulmate Website

A private exhibition of two lives. Next.js 16 · React 19 · TypeScript · Tailwind v4 · GSAP 3.15 (ScrollTrigger, SplitText) · Lenis.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (fully static)
```

To test on a phone: run `npm run dev`, then open `http://<your-mac-ip>:3000` on the phone (same Wi-Fi). The Network address `next dev` prints is the one to use.

Next 16 blocks dev-server requests from any address except `localhost`, so `next.config.ts` allows `192.168.*.*` through `allowedDevOrigins`. If a network gives the Mac a different range (e.g. `10.x.x.x`), add it there. Otherwise the page loads on the phone, but no JavaScript runs, so there are no animations.

## How it's wired

```
content/*.ts        your data: Overture names + opener, plates, moving pictures, letters, room order
     │
lib/content.ts      selectors: orientation, grouping by room, count
     │
app/page.tsx        walks rooms[] and hangs each room
     │
components/rooms/*  render + purely visual choices (sizes, scatter)
```

| Path | What lives there |
|---|---|
| `src/app/globals.css` | Design tokens (palette, fonts, easing). The design system. |
| `src/app/fonts.ts` | Self-hosted fonts via `next/font/local` |
| `src/lib/gsap.ts` | Single place GSAP plugins are registered. Import GSAP from here. |
| `src/lib/motion.ts` | Touch / reduced-motion checks and shared media queries |
| `src/lib/format.ts` | Display formatters shared by server and client code (e.g. `013` plate count) |
| `src/components/providers/SmoothScroll.tsx` | Lenis ↔ ScrollTrigger sync (off on touch) |
| `src/content/types.ts` | The contract between content and components |
| `src/content/rooms.ts` | Floor plan: room order and headings |
| `src/content/overture.ts` | Overture: our names, the opener photo, its alt text and focal point |
| `src/content/plates.ts` | Photos |
| `src/content/movingPictures.ts` | Videos |
| `src/content/letters.ts` | Letters |
| `src/assets/plates/`, `src/assets/overture/`, `src/assets/posters/` | Image files (static imports) |
| `public/videos/` | MP4 files |

## Media guidelines

- Photos: JPG. In rows and grids (Rooms I, II, III), 1280px or more on the long edge is enough. For big photos, use 2400px or more if you have it: Room III's full-size viewer, and the Overture opener (full-screen on phones, a framed plate on desktop). Next.js makes the smaller sizes and never upscales.
- Overture opener: if the people in it aren't centred, set `focus` in `src/content/overture.ts` (e.g. `"70% 65%"`) so a phone's crop keeps them in frame.
- Videos: H.264 MP4, ≤1080p, ideally under 8 MB each. Vertical is fine.
- Every photo and video needs `alt` text.
