/**
 * plates.ts — every photograph in the archive.
 *
 * Photos carry no visible text on the site, so an entry is only the file,
 * where it hangs, and its alt text (read aloud by screen readers).
 *
 * How to add a photo:
 *   1. Drop the file in src/assets/plates/  (JPG or PNG). Size by use:
 *      - rows/grids (Rooms I–III): ≥1280px on the long edge is enough
 *      - full-screen (Room III's PhotoViewer): ≥2400px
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
// Room I, At the Table. Numbered files (food-date-pics-1 … 13), in display
// order. All .jpg. 1 and 2 are landscape (4:3); the rest are portrait (3:4).
import foodPic1 from "@/assets/plates/food-date-pics-1.jpg";
import foodPic2 from "@/assets/plates/food-date-pics-2.jpg";
import foodPic3 from "@/assets/plates/food-date-pics-3.jpg";
import foodPic4 from "@/assets/plates/food-date-pics-4.jpg";
import foodPic5 from "@/assets/plates/food-date-pics-5.jpg";
import foodPic6 from "@/assets/plates/food-date-pics-6.jpg";
import foodPic7 from "@/assets/plates/food-date-pics-7.jpg";
import foodPic8 from "@/assets/plates/food-date-pics-8.jpg";
import foodPic9 from "@/assets/plates/food-date-pics-9.jpg";
import foodPic10 from "@/assets/plates/food-date-pics-10.jpg";
import foodPic11 from "@/assets/plates/food-date-pics-11.jpg";
import foodPic12 from "@/assets/plates/food-date-pics-12.jpg";
import foodPic13 from "@/assets/plates/food-date-pics-13.jpg";

// Room II, Elsewhere. Numbered per place (bantayan-pics-N, cebu-pics-N,
// macrohon-pics-N). Mind the extensions: they're a mix of .jpg and .jpeg,
// and each import must match its real file exactly. Bantayan has no 13 or
// 14 on disk, so the numbers skip from 12 to 15.
import bantayan1 from "@/assets/plates/bantayan-pics-1.jpeg";
import bantayan2 from "@/assets/plates/bantayan-pics-2.jpeg";
import bantayan3 from "@/assets/plates/bantayan-pics-3.jpg";
import bantayan4 from "@/assets/plates/bantayan-pics-4.jpg";
import bantayan5 from "@/assets/plates/bantayan-pics-5.jpeg";
import bantayan6 from "@/assets/plates/bantayan-pics-6.jpeg";
import bantayan7 from "@/assets/plates/bantayan-pics-7.jpeg";
import bantayan8 from "@/assets/plates/bantayan-pics-8.jpeg";
import bantayan9 from "@/assets/plates/bantayan-pics-9.jpeg";
import bantayan10 from "@/assets/plates/bantayan-pics-10.jpeg";
import bantayan11 from "@/assets/plates/bantayan-pics-11.jpg";
import bantayan12 from "@/assets/plates/bantayan-pics-12.jpg";
import bantayan15 from "@/assets/plates/bantayan-pics-15.jpg";
import bantayan16 from "@/assets/plates/bantayan-pics-16.jpg";
import bantayan17 from "@/assets/plates/bantayan-pics-17.jpg";
import bantayan18 from "@/assets/plates/bantayan-pics-18.jpg";
import bantayan19 from "@/assets/plates/bantayan-pics-19.jpg";
import cebu1 from "@/assets/plates/cebu-pics-1.jpeg";
import cebu2 from "@/assets/plates/cebu-pics-2.jpeg";
import cebu3 from "@/assets/plates/cebu-pics-3.jpeg";
import cebu4 from "@/assets/plates/cebu-pics-4.jpeg";
import cebu5 from "@/assets/plates/cebu-pics-5.jpeg";
import cebu6 from "@/assets/plates/cebu-pics-6.jpeg";
import cebu7 from "@/assets/plates/cebu-pics-7.jpg";
import cebu8 from "@/assets/plates/cebu-pics-8.jpg";
import cebu9 from "@/assets/plates/cebu-pics-9.jpg";
import cebu10 from "@/assets/plates/cebu-pics-10.jpg";
import macrohon1 from "@/assets/plates/macrohon-pics-1.jpg";
import macrohon2 from "@/assets/plates/macrohon-pics-2.jpeg";
import macrohon3 from "@/assets/plates/macrohon-pics-3.jpeg";
import macrohon4 from "@/assets/plates/macrohon-pics-4.jpeg";

// Room III, Ordinary Days. Numbered files (ordinary-days-pic1 … pic42), in
// display order. Mind the extensions: pic1–pic4 are .jpg, the rest .jpeg.
import odPic1 from "@/assets/plates/ordinary-days-pic1.jpg";
import odPic2 from "@/assets/plates/ordinary-days-pic2.jpg";
import odPic3 from "@/assets/plates/ordinary-days-pic3.jpg";
import odPic4 from "@/assets/plates/ordinary-days-pic4.jpg";
import odPic5 from "@/assets/plates/ordinary-days-pic5.jpeg";
import odPic6 from "@/assets/plates/ordinary-days-pic6.jpeg";
import odPic7 from "@/assets/plates/ordinary-days-pic7.jpeg";
import odPic8 from "@/assets/plates/ordinary-days-pic8.jpeg";
import odPic9 from "@/assets/plates/ordinary-days-pic9.jpeg";
import odPic10 from "@/assets/plates/ordinary-days-pic10.jpeg";
import odPic11 from "@/assets/plates/ordinary-days-pic11.jpeg";
import odPic12 from "@/assets/plates/ordinary-days-pic12.jpeg";
import odPic13 from "@/assets/plates/ordinary-days-pic13.jpeg";
import odPic14 from "@/assets/plates/ordinary-days-pic14.jpeg";
import odPic15 from "@/assets/plates/ordinary-days-pic15.jpeg";
import odPic16 from "@/assets/plates/ordinary-days-pic16.jpeg";
import odPic17 from "@/assets/plates/ordinary-days-pic17.jpeg";
import odPic18 from "@/assets/plates/ordinary-days-pic18.jpeg";
import odPic19 from "@/assets/plates/ordinary-days-pic19.jpeg";
import odPic20 from "@/assets/plates/ordinary-days-pic20.jpeg";
import odPic21 from "@/assets/plates/ordinary-days-pic21.jpeg";
import odPic22 from "@/assets/plates/ordinary-days-pic22.jpeg";
import odPic23 from "@/assets/plates/ordinary-days-pic23.jpeg";
import odPic24 from "@/assets/plates/ordinary-days-pic24.jpeg";
import odPic25 from "@/assets/plates/ordinary-days-pic25.jpeg";
import odPic26 from "@/assets/plates/ordinary-days-pic26.jpeg";
import odPic27 from "@/assets/plates/ordinary-days-pic27.jpeg";
import odPic28 from "@/assets/plates/ordinary-days-pic28.jpeg";
import odPic29 from "@/assets/plates/ordinary-days-pic29.jpeg";
import odPic30 from "@/assets/plates/ordinary-days-pic30.jpeg";
import odPic31 from "@/assets/plates/ordinary-days-pic31.jpeg";
import odPic32 from "@/assets/plates/ordinary-days-pic32.jpeg";
import odPic33 from "@/assets/plates/ordinary-days-pic33.jpeg";
import odPic34 from "@/assets/plates/ordinary-days-pic34.jpeg";
import odPic35 from "@/assets/plates/ordinary-days-pic35.jpeg";
import odPic36 from "@/assets/plates/ordinary-days-pic36.jpeg";
import odPic37 from "@/assets/plates/ordinary-days-pic37.jpeg";
import odPic38 from "@/assets/plates/ordinary-days-pic38.jpeg";
import odPic39 from "@/assets/plates/ordinary-days-pic39.jpeg";
import odPic40 from "@/assets/plates/ordinary-days-pic40.jpeg";
import odPic41 from "@/assets/plates/ordinary-days-pic41.jpeg";
import odPic42 from "@/assets/plates/ordinary-days-pic42.jpeg";

/**
 * Room I's photos in display order (left to right along the row). Same
 * pattern as Room III below: to reorder, move a name in this list; the id
 * comes from its position.
 */
const tablePhotos = [
  foodPic1, foodPic2, foodPic3, foodPic4, foodPic5, foodPic6, foodPic7,
  foodPic8, foodPic9, foodPic10, foodPic11, foodPic12, foodPic13,
];

/** One alt text for every Room I photo (Ariel's choice; never shown). */
const TABLE_ALT = "Me and my Soulmate with our kind of date";

/**
 * Room II's photos, grouped by place. Each place has one alt text, and its
 * photos are [id, image] pairs in display order. The id is written out
 * (not built from the position, as in Rooms I and III) because the
 * Bantayan numbers have a gap, and the id should match the file name.
 *
 * Places in display order: all of Bantayan, then Cebu, then Macrohon. In
 * the collage, photo 1 takes the large back slot at the top left, then it
 * zig-zags down (see SLOTS in ElsewhereRoom.tsx).
 */
const elsewherePlaces = [
  {
    alt: "Me and my soulmate at Bantayan",
    photos: [
      ["bantayan-pics-1", bantayan1], ["bantayan-pics-2", bantayan2],
      ["bantayan-pics-3", bantayan3], ["bantayan-pics-4", bantayan4],
      ["bantayan-pics-5", bantayan5], ["bantayan-pics-6", bantayan6],
      ["bantayan-pics-7", bantayan7], ["bantayan-pics-8", bantayan8],
      ["bantayan-pics-9", bantayan9], ["bantayan-pics-10", bantayan10],
      ["bantayan-pics-11", bantayan11], ["bantayan-pics-12", bantayan12],
      ["bantayan-pics-15", bantayan15], ["bantayan-pics-16", bantayan16],
      ["bantayan-pics-17", bantayan17], ["bantayan-pics-18", bantayan18],
      ["bantayan-pics-19", bantayan19],
    ],
  },
  {
    alt: "Me and my soulmate at Cebu",
    photos: [
      ["cebu-pics-1", cebu1], ["cebu-pics-2", cebu2],
      ["cebu-pics-3", cebu3], ["cebu-pics-4", cebu4],
      ["cebu-pics-5", cebu5], ["cebu-pics-6", cebu6],
      ["cebu-pics-7", cebu7], ["cebu-pics-8", cebu8],
      ["cebu-pics-9", cebu9], ["cebu-pics-10", cebu10],
    ],
  },
  {
    alt: "Me and my soulmate at Macrohon",
    photos: [
      ["macrohon-pics-1", macrohon1], ["macrohon-pics-2", macrohon2],
      ["macrohon-pics-3", macrohon3], ["macrohon-pics-4", macrohon4],
    ],
  },
] as const;

/**
 * Room III's photos in display order (grid order: left to right, top to
 * bottom). To reorder, move an import name in this list. To add one, add
 * its import above and its name here; its id comes from its position.
 */
const ordinaryDaysPhotos = [
  odPic1, odPic2, odPic3, odPic4, odPic5, odPic6, odPic7,
  odPic8, odPic9, odPic10, odPic11, odPic12, odPic13, odPic14,
  odPic15, odPic16, odPic17, odPic18, odPic19, odPic20, odPic21,
  odPic22, odPic23, odPic24, odPic25, odPic26, odPic27, odPic28,
  odPic29, odPic30, odPic31, odPic32, odPic33, odPic34, odPic35,
  odPic36, odPic37, odPic38, odPic39, odPic40, odPic41, odPic42,
];

/** One alt text for every Room III photo (Ariel's choice; never shown). */
const ORDINARY_DAYS_ALT = "A photo with my soulmate in our ordinary days";

export const plates: Plate[] = [
  // Room I, At the Table: 13 photos, generated from `tablePhotos` the same
  // way as Room III below. Order here = order in the row.
  // id: "food-date-pics-1", "…-2", … matching the file names.
  ...tablePhotos.map(
    (image, i): Plate => ({
      id: `food-date-pics-${i + 1}`,
      room: "table",
      image,
      alt: TABLE_ALT,
    }),
  ),

  // Room II, Elsewhere: 31 photos, generated from `elsewherePlaces` above.
  // flatMap: each place turns into its list of plates, and the lists are
  // joined end to end (Bantayan, then Cebu, then Macrohon); `...` spreads
  // them into this array. Every photo of a place shares the place's alt.
  ...elsewherePlaces.flatMap(({ alt, photos }) =>
    photos.map(
      ([id, image]): Plate => ({ id, room: "elsewhere", image, alt }),
    ),
  ),

  // Room III, Ordinary Days: 42 photos, generated from the list above
  // instead of 42 near-identical lines. Each entry is an ordinary Plate,
  // so the selectors and the plate count treat them exactly
  // like the rest. `...` spreads the 42 generated entries into this array.
  // id: "ordinary-days-pic1", "…pic2", … matching the file names.
  ...ordinaryDaysPhotos.map(
    (image, i): Plate => ({
      id: `ordinary-days-pic${i + 1}`,
      room: "ordinary-days",
      image,
      alt: ORDINARY_DAYS_ALT,
    }),
  ),
];
