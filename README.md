# The Archive — My Soulmate Website

A private exhibition of two lives. Next.js 16 · React 19 · TypeScript · Tailwind v4 · GSAP 3.15 (ScrollTrigger, SplitText) · Lenis.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (fully static)
```

To test on your iPhone: run `npm run dev -- -H 0.0.0.0`, then open `http://<your-mac-ip>:3000` on the phone (same Wi-Fi).

## How it's wired

```
content/*.ts        your data: plates, moving pictures, letters, room order
     │
lib/content.ts      selectors: orientation, grouping by room, count
     │
app/page.tsx        walks rooms[] and hangs each room
     │
components/rooms/*  render only, never compute
```

| Path | What lives there |
|---|---|
| `src/app/globals.css` | Design tokens (palette, fonts, easing). The design system. |
| `src/app/fonts.ts` | Self-hosted fonts via `next/font/local` |
| `src/lib/gsap.ts` | Single place GSAP plugins are registered. Import GSAP from here. |
| `src/lib/motion.ts` | Touch / reduced-motion checks and shared media queries |
| `src/components/providers/SmoothScroll.tsx` | Lenis ↔ ScrollTrigger sync (off on touch) |
| `src/content/types.ts` | The contract between content and components |
| `src/content/rooms.ts` | Floor plan: room order and headings |
| `src/content/plates.ts` | Photos |
| `src/content/movingPictures.ts` | Videos |
| `src/content/letters.ts` | Letters |
| `src/assets/plates/`, `src/assets/posters/` | Image files (static imports) |
| `public/videos/` | MP4 files |

## Media guidelines

- Photos: JPG, ~2400px long edge. Next.js makes the smaller sizes.
- Videos: H.264 MP4, ≤1080p, ideally under 8 MB each. Vertical is fine.
- Every photo and video needs `alt` text.
