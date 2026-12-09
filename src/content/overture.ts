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

// Static imports, so Next.js reads each photo's size at build time and
// makes its blur placeholder. Like plates.ts, a missing or renamed file is
// a BUILD error, not a broken image, so renaming a photo means updating
// its import here too.
//
// Almost all are 3:4 portrait already, so the crop to the cell is a no-op
// (with-rumi is a touch wider and loses a sliver at the sides). The one
// landscape photo, with-pets (4:3), keeps only the middle ~56% of its width.
import beachPhoto from "@/assets/overture/beach-photo.jpg";
import elevatorPhoto from "@/assets/overture/elevator-photo.jpeg";
import freddyWednesday from "@/assets/overture/freddy-wednesday.jpeg";
import massPhoto from "@/assets/overture/mass-photo.jpeg";
import mirrorPhoto2 from "@/assets/overture/mirror-photo-2.jpeg";
import ridingPhoto from "@/assets/overture/riding-photo.jpeg";
import selfiePic from "@/assets/overture/selfie-pic.jpeg";
import mirrorPhoto from "@/assets/overture/mirror-photo.jpeg";
import withCoco from "@/assets/overture/with-coco.jpeg";
import withRumi from "@/assets/overture/with-rumi.jpeg";
import throwbackPhoto from "@/assets/overture/throwback-photo.jpeg";
import withPets from "@/assets/overture/with-pets.jpeg";

export const overture: Overture = {
  // Display order: Ariel first, then Ivana.
  names: ["Ariel", "Ivana"],
  // Ariel's chosen order. Reading order: on a phone rows of 3 (1–3 on top),
  // on desktop rows of 6 (1–6 on top).
  plates: [
    { id: "beach-photo", image: beachPhoto, alt: "Having fun at the beach" },
    { id: "elevator-photo", image: elevatorPhoto, alt: "Photo time in the elevator" },
    { id: "freddy-wednesday", image: freddyWednesday, alt: "Us dressed as Freddy and Wednesday" },
    { id: "mass-photo", image: massPhoto, alt: "Attending the Holy Mass together" },
    { id: "mirror-photo-2", image: mirrorPhoto2, alt: "Mirror photo with my soulmate" },
    { id: "riding-photo", image: ridingPhoto, alt: "Riding a motorcycle with my soulmate" },
    { id: "selfie-pic", image: selfiePic, alt: "Selfie with my soulmate" },
    { id: "mirror-photo", image: mirrorPhoto, alt: "Another mirror pic with my soulmate" },
    { id: "with-coco", image: withCoco, alt: "Us with Coco" },
    { id: "with-rumi", image: withRumi, alt: "Us with Rumi" },
    { id: "throwback-photo", image: throwbackPhoto, alt: "Us from a long time ago" },
    {
      id: "with-pets",
      image: withPets,
      alt: "With our babies - Rumi and Coco",
      // 1280×960 landscape: the 3:4 cell shows only 720 of its 1280px width.
      // Centred, that window (x 280–1000) cut Ivana's face in half. 80%
      // slides it to x ≈ 448–1168: Rumi's face, both of us, and Coco all
      // stay in, losing only Rumi's ear tip and a sliver of hair at the right.
      // (Window start = (1280 − 720) × 80% = 448px.)
      focus: "80% 50%",
    },
  ],
};
