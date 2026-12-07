/**
 * movingPictures.ts — YOUR SLICE. The short videos.
 *
 * How to add a video:
 *   1. Put the MP4 in public/videos/  (H.264, ≤ 1080p, ideally < 8 MB each;
 *      vertical phone clips are perfect as-is)
 *   2. Grab a still frame as a JPG into src/assets/posters/ and import it.
 *   3. Add an entry:
 *        {
 *          id: "laughing-at-dinner",
 *          src: "/videos/laughing-at-dinner.mp4",
 *          poster: laughingPoster,
 *          orientation: "portrait",
 *          alt: "Us laughing across a dinner table",
 *        },
 */
import type { MovingPicture } from "./types";

export const movingPictures: MovingPicture[] = [];
