/**
 * rooms.ts — the exhibition floor plan.
 *
 * ORDER MATTERS: this array is the order rooms appear on the page.
 * To reorder the exhibition, reorder this array. To rename a room,
 * edit its strings. These are design labels from the visual direction;
 * change any wording you like.
 */
import type { OvertureEntry, Room } from "./types";

// The array mixes two shapes: the Overture (id only) and the catalogue
// rooms (marker, name, heading). page.tsx checks the id to tell them apart.
export const rooms: (OvertureEntry | Room)[] = [
  // Id only: the Overture's title is the two names (overture.ts), and it
  // never shows a marker or heading, so it has no wording to keep here.
  { id: "overture" },
  { id: "table", marker: "I", name: "At the Table", heading: "Our Kind of *Date*" },
  { id: "elsewhere", marker: "II", name: "Elsewhere", heading: "Same us, *new* places" },
  // The Interlude holds one video: Ariel's POV of her. *view* is the
  // italic word: it's the POV, and it lands just as the video opens like
  // eyes opening (the slit in MovingPicturesExpand). "favorite" is the
  // US spelling on purpose: it's how she'd write it.
  { id: "moving-pictures", marker: "Interlude", name: "Moving Pictures", heading: "My favorite *view*" },
  { id: "ordinary-days", marker: "III", name: "Ordinary Days", heading: "Days that *add up*" },
  // Room IV holds ONE letter, so it's named for its medium (like "Moving
  // Pictures"), and the heading borrows the letter's own words. The id
  // stays "letters": it's internal (the #letters anchor, RoomId), never shown.
  { id: "letters", marker: "IV", name: "In Writing", heading: "For every *little* thing" },
  // The Coda: Ariel's birthday video message, the emotional close. Only
  // the Appendix (the Wall) comes after it.
  // *Video* is the italic word: it's the point of the room, and it pairs
  // with "The Non-Negotiable" (a video, every year, no exceptions).
  { id: "message", marker: "Coda", name: "The Non-Negotiable", heading: "Your Birthday *Video* Greeting" },
  // The Wall: every photo at once, dragged around on Night. The last room.
  // "Appendix", because "Coda" already means the ending: a catalogue's
  // appendix is everything else, gathered at the back. "last" is the
  // italic word: every last photo, in the last room.
  { id: "wall", marker: "Appendix", name: "Our Photo Wall", heading: "Every *last* one" },
];
