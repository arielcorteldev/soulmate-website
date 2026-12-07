/**
 * overture.ts — the opening screen (Room 00).
 *
 * The intro plays by itself on load: the names assemble letter by letter,
 * the plate-count loader runs, then a slit mask opens onto the opener photo.
 * This file holds only the data; the animation lives in the Overture room
 * component.
 *
 * To swap the opener photo:
 *   1. Drop the full-size file in src/assets/overture/ (≥2400px on the long
 *      edge, so it stays sharp full-screen on an iPhone).
 *   2. Change the import below to point at it, and update `alt`.
 */
import type { Overture } from "./types";

// TEMP stand-in so the intro can be built and tested before the real opener
// is ready. It's a 1280px Room I photo, so it will look a little soft at full
// screen; that's expected and goes away when the real file replaces it.
// (Like plates.ts, a missing file here is a BUILD error, not a broken image.)
import opener from "@/assets/plates/first-laasin.jpeg";

export const overture: Overture = {
  // Display order: Ariel first, then Ivana.
  names: ["Ariel", "Ivana"],
  opener,
  // TEMP placeholder alt. Replace it with a real description together with
  // the photo.
  alt: "[alt: opener photo]",
};
