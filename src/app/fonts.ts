/**
 * fonts.ts — the three typographic "voices" of The Archive.
 *
 * Why next/font/local instead of next/font/google?
 * The .woff2 files live in /src/fonts (copied from Fontsource), so the
 * build never needs network access, and Next.js still gives us:
 *   - automatic preloading (no flash of fallback font)
 *   - size-adjusted fallbacks (no layout shift when the real font loads)
 *
 * Each font exposes a CSS variable (e.g. --font-instrument). globals.css
 * maps those variables onto Tailwind's font utilities:
 *   font-serif → Instrument Serif  (display headings, italic emphasis)
 *   font-sans  → Inter Tight       (body text)
 *   font-mono  → JetBrains Mono    (catalogue labels: No. · date · place)
 */
import localFont from "next/font/local";

/** Display serif — only ships weight 400, in normal + italic. */
export const instrumentSerif = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

/** Body sans — a variable font, so one file covers every weight 100–900. */
export const interTight = localFont({
  src: [
    { path: "../fonts/inter-tight-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/inter-tight-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-inter-tight",
  display: "swap",
});

/** Label mono — variable weight, upright only (labels are never italic). */
export const jetbrainsMono = localFont({
  src: [{ path: "../fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-jetbrains",
  display: "swap",
});
