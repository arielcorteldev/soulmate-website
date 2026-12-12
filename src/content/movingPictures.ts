/**
 * movingPictures.ts — the Interlude's one video: Ariel's POV, an edit of
 * the moments he filmed of her.
 *
 * It used to be a stack of five separate clips. Five clips one after
 * another read like a feed, so they're now cut into ONE short video
 * (around 60s, vertical) that plays as she passes, muted and looping,
 * with "Tap for sound".
 *
 * It's a single MovingPicture (id, src, poster, alt), the same shape as
 * the Coda's message.ts, so both rooms share one type.
 *
 * PLACEHOLDER: until the edit is done, this points at the old `chowking`
 * clip (vertical) so the room can be built and tested. (Not `kfc`: the
 * Coda's placeholder already uses that one.) To swap in the real edit:
 *   1. Put the MP4 in public/videos/  (H.264, ≤ 1080p, vertical 9:16,
 *      no burned-in text: titles, dates and captions break the
 *      "videos carry no text" rule just like a label under a photo would).
 *   2. Grab a still frame as a JPG into src/assets/posters/ and import it
 *      below. Keep the video's exact shape (a frame grab, not a crop): the
 *      room sizes the frame from the poster's width and height.
 *   3. Update id, src, poster and alt.
 *
 * No selector in lib/content.ts: there's one video, always vertical, so
 * there's nothing to derive. page.tsx reads it directly, like the Coda.
 *
 * Why `src` is a string but `poster` is an import: Next.js processes
 * images at build time (sizes, blur placeholder), but not videos. Files
 * in public/ are served as-is at their path, so the video is just a URL.
 */
import type { MovingPicture } from "./types";

import povPoster from "@/assets/posters/chowking.jpg";

export const movingPicture: MovingPicture = {
  id: "pov",
  src: "/videos/chowking.mp4",
  poster: povPoster,
  // Read by screen readers only; never shown (videos carry no text).
  alt: "[Alt text for the POV video]",
};
