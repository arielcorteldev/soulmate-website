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

import gerrysDatePoster from "@/assets/posters/gerrys-date.jpg";
import mcdonaldsPoster from "@/assets/posters/mcdonalds.jpg";
import ukayUkayPoster from "@/assets/posters/ukay-ukay.jpg";

export const movingPictures: MovingPicture[] = [
  {
    id: "gerrys-date",
    src: "/videos/gerrys-date.mp4",
    poster: gerrysDatePoster,
    alt: "[Describe the gerrys-date clip: who's in it and what happens]",
  },
  {
    id: "mcdonalds",
    src: "/videos/mcdonalds.mp4",
    poster: mcdonaldsPoster,
    alt: "[Describe the mcdonalds clip: who's in it and what happens]",
  },
  {
    id: "ukay-ukay",
    src: "/videos/ukay-ukay.mp4",
    poster: ukayUkayPoster,
    alt: "[Describe the ukay-ukay clip: who's in it and what happens]",
  },
];
