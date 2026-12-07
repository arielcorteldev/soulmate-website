/**
 * plates.ts — every photograph in the archive.
 *
 * Photos carry no visible text on the site, so an entry is only the file,
 * where it hangs, and its alt text (read aloud by screen readers).
 *
 * How to add a photo:
 *   1. Drop the file in src/assets/plates/  (JPG or PNG; export at ~2400px
 *      on the long edge — Next.js generates smaller sizes automatically)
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
import firstLaasin from "@/assets/plates/first-laasin.jpeg";
// PLACEHOLDERS: imported in filename order until Ariel supplies alt text + order.
import burgersLaasin from "@/assets/plates/burgers-laasin.jpeg";
import donutsAtHome from "@/assets/plates/donuts-at-home.jpeg";
import endorfeineDate from "@/assets/plates/endorfeine-date.jpeg";
import jollibeeDate from "@/assets/plates/jollibee-date.jpeg";
import lechonTogether from "@/assets/plates/lechon-together.jpeg";
import makdoDate from "@/assets/plates/makdo-date.jpeg";
import mangInasalDate from "@/assets/plates/mang-inasal-date.jpeg";
import mangInasalDate2 from "@/assets/plates/manginsal-date-2.jpeg";
import mangInasalDate3 from "@/assets/plates/manginasal-date-3.jpeg";
import pedalingDate from "@/assets/plates/pedaling-date.jpeg";
import shakeysDate from "@/assets/plates/shakeys-date.jpeg";
import silogPedaling from "@/assets/plates/silog-pedaling.jpeg";
import spysDate from "@/assets/plates/spys-date.jpeg";
import streatDate from "@/assets/plates/streat-date.jpeg";
import wingsDate from "@/assets/plates/wings-date.jpeg";
import withShamie from "@/assets/plates/with-shamie.jpeg";

export const plates: Plate[] = [
  // The first plate in the archive (1280×960, landscape).
  {
    id: "first-laasin",
    room: "table",
    image: firstLaasin,
    alt: "First date at La Asin with my soulmate",
  },

  /* ---------------------------------------------------------------- */
  /* PLACEHOLDERS — visible on the site so we can see the layout.     */
  /* Each [bracketed] alt is waiting for Ariel's real description;    */
  /* the bracket holds the filename. Room is a guess ("table") —      */
  /* change it per photo. Reorder freely: order = display order.      */
  /* ---------------------------------------------------------------- */
  { id: "burgers-laasin", room: "table", image: burgersLaasin, alt: "[alt: burgers-laasin]" },
  { id: "donuts-at-home", room: "table", image: donutsAtHome, alt: "[alt: donuts-at-home]" },
  { id: "endorfeine-date", room: "table", image: endorfeineDate, alt: "[alt: endorfeine-date]" },
  { id: "jollibee-date", room: "table", image: jollibeeDate, alt: "[alt: jollibee-date]" },
  { id: "lechon-together", room: "table", image: lechonTogether, alt: "[alt: lechon-together]" },
  { id: "makdo-date", room: "table", image: makdoDate, alt: "[alt: makdo-date]" },
  { id: "mang-inasal-date", room: "table", image: mangInasalDate, alt: "[alt: mang-inasal-date]" },
  { id: "manginsal-date-2", room: "table", image: mangInasalDate2, alt: "[alt: manginsal-date-2]" },
  { id: "manginasal-date-3", room: "table", image: mangInasalDate3, alt: "[alt: manginasal-date-3]" },
  { id: "pedaling-date", room: "table", image: pedalingDate, alt: "[alt: pedaling-date]" },
  { id: "shakeys-date", room: "table", image: shakeysDate, alt: "[alt: shakeys-date]" },
  { id: "silog-pedaling", room: "table", image: silogPedaling, alt: "[alt: silog-pedaling]" },
  { id: "spys-date", room: "table", image: spysDate, alt: "[alt: spys-date]" },
  { id: "streat-date", room: "table", image: streatDate, alt: "[alt: streat-date]" },
  { id: "wings-date", room: "table", image: wingsDate, alt: "[alt: wings-date]" },
  { id: "with-shamie", room: "table", image: withShamie, alt: "[alt: with-shamie]" },
];
