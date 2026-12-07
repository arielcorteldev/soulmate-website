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

// 1800×2400 portrait. Portrait suits the iPhone, which is the primary screen:
// it fills a phone screen with almost no crop. (Like plates.ts, a missing
// file here is a BUILD error, not a broken image.)
import opener from "@/assets/overture/overture-photo.jpg";

export const overture: Overture = {
  // Display order: Ariel first, then Ivana.
  names: ["Ariel", "Ivana"],
  opener,
  alt: "Soulmates having fun at the beach",
  // We stand right of centre, so the default centred crop cut Ivana off at
  // the phone's right edge and showed mostly sky on desktop. This keeps us
  // both in frame on every screen shape. (x% from left, y% from top.)
  focus: "70% 65%",
};
