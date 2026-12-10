/**
 * movingPictures.ts — the short videos of the Interlude.
 *
 * How to add a video:
 *   1. Put the MP4 in public/videos/  (H.264, ≤ 1080p, ideally < 8 MB each;
 *      vertical phone clips are perfect as-is)
 *   2. Grab a still frame as a JPG into src/assets/posters/ and import it.
 *      Keep the clip's exact shape (no cropping): the selector reads the
 *      clip's orientation off this image.
 *   3. Add an entry:
 *        {
 *          id: "laughing-at-dinner",
 *          src: "/videos/laughing-at-dinner.mp4",
 *          poster: laughingPoster,
 *          alt: "Us laughing across a dinner table",
 *        },
 *
 * Array order = display order. The FIRST clip is the hero: it's the one
 * whose small frame expands to full-bleed as the room opens.
 *
 * Why `src` is a string but `poster` is an import: Next.js can process
 * images at build time (sizes, blur placeholder), but it doesn't process
 * videos. Files in public/ are served as-is at their path, so the video
 * is just referenced by URL.
 */
import type { MovingPicture } from "./types";

// Poster imports, in display order.
// boat is the one LANDSCAPE clip (1280×720). Nothing to set here: the
// selector reads that off this poster, and the room shows it full width
// (with Night above and below on a vertical phone screen).
import boatPoster from "@/assets/posters/boat.jpg";
import kfcPoster from "@/assets/posters/kfc.jpg";
import chowkingPoster from "@/assets/posters/chowking.jpg";
import ukayUkayPoster from "@/assets/posters/ukay-ukay.jpg";
import gerrysDatePoster from "@/assets/posters/gerrys-date.jpg";
import mcdonaldsPoster from "@/assets/posters/mcdonalds.jpg";

export const movingPictures: MovingPicture[] = [
  {
    // First = the hero: the clip that expands to full-bleed. A landscape
    // clip on purpose: on a wide desktop screen it opens to (nearly) the
    // whole screen, where a vertical hero would stop at a centred column.
    id: "boat",
    src: "/videos/boat.mp4",
    poster: boatPoster,
    alt: "Chilling at the boat",
  },
  {
    id: "kfc",
    src: "/videos/kfc.mp4",
    poster: kfcPoster,
    alt: "Trying the Doom Burger",
  },
  {
    id: "chowking",
    src: "/videos/chowking.mp4",
    poster: chowkingPoster,
    alt: "Eating the famous Chow Fan together",
  },
  {
    id: "ukay-ukay",
    src: "/videos/ukay-ukay.mp4",
    poster: ukayUkayPoster,
    alt: "Ukay-ukay session",
  },
  {
    id: "gerrys-date",
    src: "/videos/gerrys-date.mp4",
    poster: gerrysDatePoster,
    alt: "Eating dinner at Gerry's with Shamie",
  },
  {
    id: "mcdonalds",
    src: "/videos/mcdonalds.mp4",
    poster: mcdonaldsPoster,
    alt: "Breakfast at McDonald's",
  },
];
