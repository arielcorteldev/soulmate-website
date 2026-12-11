/**
 * content.ts — the selectors: raw content in, render-ready data out.
 *
 * This is the data-flow layer between content/*.ts and the components:
 *
 *   plates[] ──► getPlates() ──► DisplayPlate[] ──► getPlatesByRoom("table")
 *                    │
 *                    └─ derives orientation from image.width / image.height
 *
 *   movingPictures[] ──► getMovingPictures() ──► DisplayMovingPicture[]
 *                             │
 *                             └─ same orientation rule, read off the poster
 *
 * Photos carry no visible text (see CLAUDE.md), so there are no numbers,
 * labels or dates to format — the selectors only add LAYOUT data and
 * group plates by room. Array order in plates.ts is display order.
 *
 * Components call ONLY these functions. They never touch raw arrays.
 * Keep these functions pure: same input → same output, no side effects.
 * Purity matters because page.tsx (a Server Component) calls them at
 * render time; a pure function always produces the same HTML, so there's
 * nothing to drift between server and client.
 */
import { plates } from "@/content/plates";
import { movingPictures } from "@/content/movingPictures";
import { overture } from "@/content/overture";
import type { DisplayMovingPicture, DisplayPlate, PhotoRoomId, WallPlate } from "@/content/types";

/**
 * Classify an image by aspect ratio (width ÷ height).
 * The 0.9–1.1 band counts as "square" so a 1000×1050 crop isn't treated
 * as a portrait — layouts only care about clearly tall vs clearly wide.
 * width/height come for free from the static import (StaticImageData).
 */
function getOrientation(width: number, height: number): DisplayPlate["orientation"] {
  const ratio = width / height;
  if (ratio > 1.1) return "landscape";
  if (ratio < 0.9) return "portrait";
  return "square";
}

/** Every plate, in array order, with its orientation attached. */
export function getPlates(): DisplayPlate[] {
  return plates.map((plate) => ({
    ...plate, // keep every original field (id, room, image, alt)
    orientation: getOrientation(plate.image.width, plate.image.height),
  }));
}

/** Only the plates hanging in one room, in array order. */
export function getPlatesByRoom(room: PhotoRoomId): DisplayPlate[] {
  return getPlates().filter((plate) => plate.room === room);
}

/** Total plate count — the Overture loader counts up to this. */
export function getPlateCount(): number {
  return plates.length;
}

/**
 * Every video, in array order, with its orientation attached.
 *
 * We read the shape off the POSTER, not the video: a static image import
 * carries its width/height at build time, while an MP4 in /public is just
 * a path string the server knows nothing about. The poster is a still of
 * the same clip, so its shape is the clip's shape.
 */
export function getMovingPictures(): DisplayMovingPicture[] {
  return movingPictures.map((clip) => ({
    ...clip, // keep every original field (id, src, poster, alt)
    orientation: getOrientation(clip.poster.width, clip.poster.height),
  }));
}

/**
 * Every photo in the archive, for the Wall: all plates (Rooms I–III)
 * followed by the Overture's 12.
 *
 *   plates[]          ─┐
 *                      ├─► getWallPlates() ──► WallPlate[]  (86 today)
 *   overture.plates[] ─┘
 *
 * This is a selector (not something WallRoom does itself) because it
 * MERGES two content sources, and components never touch raw arrays.
 * It only gathers; it doesn't shuffle or place anything. Where a photo
 * hangs on the Wall is a visual choice, so that lives in WallRoom.tsx.
 *
 * Overture ids get an "overture-" prefix: the two lists were written
 * separately, so nothing stops a plate and an Overture photo from sharing
 * an id, and React keys (and the Wall's shuffle, which hashes ids) need
 * every id to be unique.
 */
export function getWallPlates(): WallPlate[] {
  return [
    ...plates.map(({ id, image, alt }) => ({ id, image, alt })),
    ...overture.plates.map(({ id, image, alt }) => ({ id: `overture-${id}`, image, alt })),
  ];
}
