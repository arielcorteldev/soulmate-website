/**
 * plates.ts — every photograph in the archive.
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
 *          title: "noodles in the rain",
 *          date: "2025-03",
 *          place: "Cebu",
 *          tableNote: "Tonkotsu ramen",
 *        },
 *
 * Array order = display order inside each room, and the order plate
 * numbers (No. 001, 002…) are assigned in.
 */
import type { Plate } from "./types";

// Static image imports. Importing (instead of a "/path" string) lets Next.js
// read the width/height at build time and generate a blur placeholder, which
// is also how the selectors will later derive each plate's orientation.
import firstLaasin from "@/assets/plates/first-laasin.jpeg";
// PLACEHOLDERS: imported in filename order until Ariel supplies details + order.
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
  // No. 001 — the first plate in the archive (1280×960, landscape).
  // Empty fields from the brief (date, tableNote, caption) are omitted rather
  // than set to "" so the selectors can simply check for `undefined` and
  // leave that part out of the label.
  {
    id: "first-laasin",
    room: "table",
    image: firstLaasin,
    alt: "First date at La Asin with my soulmate",
    title: "first la asin date",
    place: "Maasin City",
  },

  /* ---------------------------------------------------------------- */
  /* PLACEHOLDERS — visible on the site so we can see the layout.     */
  /* Every [bracketed] value is waiting for Ariel's real text; the    */
  /* bracket holds the filename so you can tell on-screen which photo */
  /* is which. Room is a guess ("table") — change it per photo.       */
  /* Reorder freely: plate numbers follow array order automatically.  */
  /* ---------------------------------------------------------------- */
  { id: "burgers-laasin", room: "table", image: burgersLaasin, alt: "[alt: burgers-laasin]", title: "[burgers-laasin]" },
  { id: "donuts-at-home", room: "table", image: donutsAtHome, alt: "[alt: donuts-at-home]", title: "[donuts-at-home]" },
  { id: "endorfeine-date", room: "table", image: endorfeineDate, alt: "[alt: endorfeine-date]", title: "[endorfeine-date]" },
  { id: "jollibee-date", room: "table", image: jollibeeDate, alt: "[alt: jollibee-date]", title: "[jollibee-date]" },
  { id: "lechon-together", room: "table", image: lechonTogether, alt: "[alt: lechon-together]", title: "[lechon-together]" },
  { id: "makdo-date", room: "table", image: makdoDate, alt: "[alt: makdo-date]", title: "[makdo-date]" },
  { id: "mang-inasal-date", room: "table", image: mangInasalDate, alt: "[alt: mang-inasal-date]", title: "[mang-inasal-date]" },
  { id: "manginsal-date-2", room: "table", image: mangInasalDate2, alt: "[alt: manginsal-date-2]", title: "[manginsal-date-2]" },
  { id: "manginasal-date-3", room: "table", image: mangInasalDate3, alt: "[alt: manginasal-date-3]", title: "[manginasal-date-3]" },
  { id: "pedaling-date", room: "table", image: pedalingDate, alt: "[alt: pedaling-date]", title: "[pedaling-date]" },
  { id: "shakeys-date", room: "table", image: shakeysDate, alt: "[alt: shakeys-date]", title: "[shakeys-date]" },
  { id: "silog-pedaling", room: "table", image: silogPedaling, alt: "[alt: silog-pedaling]", title: "[silog-pedaling]" },
  { id: "spys-date", room: "table", image: spysDate, alt: "[alt: spys-date]", title: "[spys-date]" },
  { id: "streat-date", room: "table", image: streatDate, alt: "[alt: streat-date]", title: "[streat-date]" },
  { id: "wings-date", room: "table", image: wingsDate, alt: "[alt: wings-date]", title: "[wings-date]" },
  { id: "with-shamie", room: "table", image: withShamie, alt: "[alt: with-shamie]", title: "[with-shamie]" },
];
