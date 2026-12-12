/**
 * wall.ts — the words in the Wall, the archive's last room.
 *
 * The Wall itself is every photo (gathered by getWallPlates in
 * lib/content.ts); this file holds only its two lines of text, so the
 * wording can change without touching WallRoom.tsx.
 *
 * Nothing to derive, so there's no selector: page.tsx reads it directly,
 * like letters.ts and movingPictures.ts.
 */
import type { Wall } from "./types";

export const wall: Wall = {
  // Fixed in the middle of the Wall while the photos drift under it.
  // "still open" is the emotional turn, so it's the italic part.
  line: "The archive is *still open*.",
  // In the voice of a book's colophon: who made it, for whom, and when.
  // The last words on the page.
  colophon: "Catalogued by Ariel, for Ivana · December 17, 2026",
};
