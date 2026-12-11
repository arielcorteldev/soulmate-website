/**
 * rooms.ts — the exhibition floor plan.
 *
 * ORDER MATTERS: this array is the order rooms appear on the page.
 * To reorder the exhibition, reorder this array. To rename a room,
 * edit its strings. These are design labels from the visual direction;
 * change any wording you like.
 */
import type { Room } from "./types";

export const rooms: Room[] = [
  { id: "overture", marker: "00", name: "Overture", heading: "Two lives, *one* archive" },
  { id: "table", marker: "I", name: "At the Table", heading: "Our Kind of *Date*" },
  { id: "elsewhere", marker: "II", name: "Elsewhere", heading: "Places, *layered*" },
  { id: "moving-pictures", marker: "Interlude", name: "Moving Pictures", heading: "The lights *go down*" },
  { id: "ordinary-days", marker: "III", name: "Ordinary Days", heading: "Days that *add up*" },
  // Room IV holds ONE letter, so it's named for its medium (like "Moving
  // Pictures"), and the heading borrows the letter's own words. The id
  // stays "letters": it's internal (the #letters anchor, RoomId), never shown.
  { id: "letters", marker: "IV", name: "In Writing", heading: "For every *little* thing" },
  // The Coda: Ariel's birthday video message, the last thing on the page.
  // *Video* is the italic word: it's the point of the room, and it pairs
  // with "The Non-Negotiable" (a video, every year, no exceptions).
  { id: "message", marker: "Coda", name: "The Non-Negotiable", heading: "Your Birthday *Video* Greeting" },
];
