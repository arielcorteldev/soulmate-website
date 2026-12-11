/**
 * message.ts — the Coda: one video message from Ariel, the last thing on
 * the page.
 *
 * It's a single MovingPicture (same shape as the Interlude's clips: id,
 * src, poster, alt), so it reuses that type instead of inventing a new one.
 *
 * PLACEHOLDER: until the real message is recorded, this points at the
 * Interlude's `kfc` clip (vertical, 721×1280) so the room can be built and
 * tested. To swap in the real one:
 *   1. Put the MP4 in public/videos/  (H.264, ≤ 1080p, shot vertical).
 *      Leave about a second of quiet at the start: the frame is still
 *      opening during the first ~0.5–1s after she taps Play.
 *   2. Grab a still frame as a JPG into src/assets/posters/ and import it
 *      below. Keep the video's exact shape (a frame grab, not a crop): the
 *      room sizes the frame from the poster's width and height.
 *   3. Update id, src, poster and alt.
 *
 * No selector in lib/content.ts: there's one video, always vertical, so
 * there's nothing to derive. page.tsx reads it directly, like letters.
 */
import type { MovingPicture } from "./types";

import messagePoster from "@/assets/posters/kfc.jpg";

export const message: MovingPicture = {
  id: "message",
  src: "/videos/kfc.mp4",
  poster: messagePoster,
  // Read by screen readers only; never shown (videos carry no text).
  alt: "[Alt text for the message]",
};
