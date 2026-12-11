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
// Most are 3:4 portrait already, so the crop to the cell is a no-op.
// Two are 9:16 (erickas-debut, pogi-selfie): the 3:4 cell keeps 960 of
// their 1280px height, centred unless a `focus` says otherwise. The one
// landscape photo, with-pets (4:3), keeps only ~56% of its width.
// hs-days is smaller (540×720) but still covers a cell on a 3× iPhone.
import erickasDebut from "@/assets/overture/erickas-debut.jpg";
import circleMirror from "@/assets/overture/circle-mirror.jpg";
import cuteSelfie from "@/assets/overture/cute-selfie.jpg";
import beachPhoto from "@/assets/overture/beach-photo.jpg";
import massSelfie from "@/assets/overture/mass-selfie.jpg";
import pogiSelfie from "@/assets/overture/pogi-selfie.jpg";
import withPets from "@/assets/overture/with-pets.jpg";
import mirrorPic from "@/assets/overture/mirror-pic.jpg";
import ridePhoto from "@/assets/overture/ride-photo.jpg";
import withCoco from "@/assets/overture/with-coco.jpg";
import freddyWednesday from "@/assets/overture/freddy-wednesday.jpg";
import hsDays from "@/assets/overture/hs-days.jpg";

export const overture: Overture = {
  // Display order: Ariel first, then Ivana.
  names: ["Ariel", "Ivana"],
  // Ariel's chosen order. Reading order: on a phone rows of 3 (1–3 on top),
  // on desktop rows of 6 (1–6 on top).
  plates: [
    { id: "erickas-debut", image: erickasDebut, alt: "Together since 2012" },
    { id: "circle-mirror", image: circleMirror, alt: "Our mirror photo" },
    { id: "cute-selfie", image: cuteSelfie, alt: "Sweet selfie in my room" },
    { id: "beach-photo", image: beachPhoto, alt: "Having fun at the beach" },
    { id: "mass-selfie", image: massSelfie, alt: "Us going to mass together" },
    {
      id: "pogi-selfie",
      image: pogiSelfie,
      alt: "Fun selfie",
      // 720×1280 (9:16): the 3:4 cell shows 960 of its 1280px height.
      // Centred (y 160–1120), the window clipped the tops of both heads and
      // kept the bag at the bottom. 20% slides it up to y 64–1024: both
      // foreheads stay in, and the bag mostly drops out.
      // (Window start = (1280 − 960) × 20% = 64px.)
      focus: "50% 20%",
    },
    {
      id: "with-pets",
      image: withPets,
      alt: "Us with Coco and Rumi",
      // 1280×960 landscape: the 3:4 cell shows only 720 of its 1280px width.
      // Centred, that window (x 280–1000) cut Ivana's face in half. 80%
      // slides it to x ≈ 448–1168: Rumi's face, both of us, and Coco all
      // stay in, losing only Rumi's ear tip and a sliver of hair at the right.
      // (Window start = (1280 − 720) × 80% = 448px.)
      focus: "80% 50%",
    },
    { id: "mirror-pic", image: mirrorPic, alt: "Mirror selfie with my Soulmate" },
    { id: "ride-photo", image: ridePhoto, alt: "Having fun riding around Bantayan" },
    { id: "with-coco", image: withCoco, alt: "Me and my soulmate with Coco" },
    { id: "freddy-wednesday", image: freddyWednesday, alt: "Us as Freddy and Wednesday" },
    { id: "hs-days", image: hsDays, alt: "Throwback to our HS days" },
  ],
};
