/**
 * plates.ts — every photograph in the archive.
 *
 * Photos carry no visible text on the site, so an entry is only the file,
 * where it hangs, and its alt text (read aloud by screen readers).
 *
 * How to add a photo:
 *   1. Drop the file in src/assets/plates/  (JPG or PNG). Size by use:
 *      - rows/grids (Rooms I–III): ≥1280px on the long edge is enough
 *      - full-screen (The Wall's open view): ≥2400px
 *        if you have it, or it will look soft on Retina/iPhone screens
 *      Next.js generates the smaller sizes and never upscales, so a
 *      bigger source only helps where a photo is shown big.
 *   2. Import it at the top of this file:
 *        import firstRamen from "@/assets/plates/first-ramen.jpg";
 *   3. Add an entry to the array below:
 *        {
 *          id: "first-ramen",
 *          room: "table",
 *          image: firstRamen,
 *          alt: "Two bowls of ramen on a wooden counter",
 *        },
 *
 * Array order = display order inside each room.
 */
import type { Plate } from "./types";

// Static image imports. Importing (instead of a "/path" string) lets Next.js
// read the width/height at build time and generate a blur placeholder, which
// is also how the selectors derive each plate's orientation.
//
// Every import must match a real file in src/assets/plates/. A missing file
// is a BUILD error (not a broken image at runtime), so deleting or renaming
// a photo always means updating its import here too.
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
import wingsDate from "@/assets/plates/wings-date.jpeg";
import withShamie from "@/assets/plates/with-shamie.jpeg";

// Order here = order in Room I's row (Ariel's chosen sequence).
export const plates: Plate[] = [
  { id: "first-laasin", room: "table", image: firstLaasin, alt: "Table filled with food from La Asin" },
  { id: "donuts-at-home", room: "table", image: donutsAtHome, alt: "Me and my soulmate eating donuts and fries at home" },
  { id: "burgers-laasin", room: "table", image: burgersLaasin, alt: "Two burgers on the table with my soulmate" },
  { id: "endorfeine-date", room: "table", image: endorfeineDate, alt: "Mirror selfie with my soulmate at Endorfeine Cafe" },
  { id: "jollibee-date", room: "table", image: jollibeeDate, alt: "Two burger steak supreme from Jollibee with my soulmate" },
  { id: "lechon-together", room: "table", image: lechonTogether, alt: "Lechon on the table with my soulmate" },
  { id: "makdo-date", room: "table", image: makdoDate, alt: "Me and my soulmate at Makdo with BBQ" },
  { id: "mang-inasal-date", room: "table", image: mangInasalDate, alt: "Chicken BBQ with Halo-halo at Mang Inasal with my soulmate" },
  { id: "pedaling-date", room: "table", image: pedalingDate, alt: "Silog meals at Pedaling with my soulmate" },
  { id: "shakeys-date", room: "table", image: shakeysDate, alt: "Fried chicken, spaghetti, and pizza from Shakeys with my soulmate" },
  { id: "spys-date", room: "table", image: spysDate, alt: "Beef Steak and Shrimp with my soulmate" },
  { id: "wings-date", room: "table", image: wingsDate, alt: "Chicken wings with my soulmate" },
  { id: "with-shamie", room: "table", image: withShamie, alt: "Eating at Gerry's with my 2 favorite people" },

  // ---------------------------------------------------------------------
  // TODO(Ariel): TEMPORARY stand-ins for Room II, "Elsewhere".
  // They reuse Room I's photos (a mix of 3 landscape + 4 portrait, close
  // to what a travel set looks like) so the collage can be built and tuned
  // before the real travel photos arrive. Side effect while they're here:
  // the Overture's plate count reads 7 higher than the real archive.
  // Replace these entries with the real photos; don't just add to them.
  // ---------------------------------------------------------------------
  { id: "placeholder-1", room: "elsewhere", image: firstLaasin, alt: "[placeholder]" },
  { id: "placeholder-2", room: "elsewhere", image: endorfeineDate, alt: "[placeholder]" },
  { id: "placeholder-3", room: "elsewhere", image: makdoDate, alt: "[placeholder]" },
  { id: "placeholder-4", room: "elsewhere", image: lechonTogether, alt: "[placeholder]" },
  { id: "placeholder-5", room: "elsewhere", image: withShamie, alt: "[placeholder]" },
  { id: "placeholder-6", room: "elsewhere", image: wingsDate, alt: "[placeholder]" },
  { id: "placeholder-7", room: "elsewhere", image: donutsAtHome, alt: "[placeholder]" },
];
