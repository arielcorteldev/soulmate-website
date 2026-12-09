/**
 * overture.ts — the opening screen (Room 00).
 *
 * The intro plays by itself on load: the names assemble letter by letter,
 * the plate-count loader runs, then the grid of photos below is revealed.
 * This file holds only the data; the layout lives in OvertureGrid.tsx and
 * the animation in OvertureIntro.tsx.
 *
 * To set the grid photos (exactly 12):
 *   1. Drop the files in src/assets/overture/. Each is shown small (about a
 *      third of a phone screen wide), so ≥1280px on the long edge is plenty.
 *      Every photo is CROPPED to a 3:4 portrait cell, keeping the middle,
 *      so pick photos whose subject sits near the centre.
 *   2. Import each one below, and list them in `plates` in reading order:
 *      left to right, top to bottom (3 per row on a phone, 6 on desktop).
 *   3. Give each an `alt`.
 */
import type { Overture } from "./types";

// ─── PLACEHOLDERS ──────────────────────────────────────────────────────
// Until Ariel supplies the real Overture set, the grid borrows existing
// files so the layout can be tuned on a real screen. The alt text is a
// [bracketed] placeholder on purpose: no invented descriptions. Replace
// these imports and entries with the real photos.
// (Like plates.ts, a missing file here is a BUILD error, not a broken image.)
import beach from "@/assets/overture/overture-photo.jpg";
import firstLaasin from "@/assets/plates/first-laasin.jpeg";
import donutsAtHome from "@/assets/plates/donuts-at-home.jpeg";
import burgersLaasin from "@/assets/plates/burgers-laasin.jpeg";
import endorfeineDate from "@/assets/plates/endorfeine-date.jpeg";
import jollibeeDate from "@/assets/plates/jollibee-date.jpeg";
import lechonTogether from "@/assets/plates/lechon-together.jpeg";
import makdoDate from "@/assets/plates/makdo-date.jpeg";
import mangInasalDate from "@/assets/plates/mang-inasal-date.jpeg";
import pedalingDate from "@/assets/plates/pedaling-date.jpeg";
import shakeysDate from "@/assets/plates/shakeys-date.jpeg";
import spysDate from "@/assets/plates/spys-date.jpeg";

export const overture: Overture = {
  // Display order: Ariel first, then Ivana.
  names: ["Ariel", "Ivana"],
  // 12 placeholders: the grid's exact size (3×4 on a phone, 6×2 on desktop).
  plates: [
    { id: "placeholder-1", image: beach, alt: "[Overture photo 1 alt]" },
    { id: "placeholder-2", image: firstLaasin, alt: "[Overture photo 2 alt]" },
    { id: "placeholder-3", image: donutsAtHome, alt: "[Overture photo 3 alt]" },
    { id: "placeholder-4", image: burgersLaasin, alt: "[Overture photo 4 alt]" },
    { id: "placeholder-5", image: endorfeineDate, alt: "[Overture photo 5 alt]" },
    { id: "placeholder-6", image: jollibeeDate, alt: "[Overture photo 6 alt]" },
    { id: "placeholder-7", image: lechonTogether, alt: "[Overture photo 7 alt]" },
    { id: "placeholder-8", image: makdoDate, alt: "[Overture photo 8 alt]" },
    { id: "placeholder-9", image: mangInasalDate, alt: "[Overture photo 9 alt]" },
    { id: "placeholder-10", image: pedalingDate, alt: "[Overture photo 10 alt]" },
    { id: "placeholder-11", image: shakeysDate, alt: "[Overture photo 11 alt]" },
    { id: "placeholder-12", image: spysDate, alt: "[Overture photo 12 alt]" },
  ],
};
