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
  { id: "table", marker: "I", name: "At the Table", heading: "Food is the *thread*" },
  { id: "elsewhere", marker: "II", name: "Elsewhere", heading: "Places, *layered*" },
  { id: "moving-pictures", marker: "Interlude", name: "Moving Pictures", heading: "The lights *go down*" },
  { id: "ordinary-days", marker: "III", name: "Ordinary Days", heading: "An *index* of days" },
  { id: "letters", marker: "IV", name: "Letters", heading: "Read *at your pace*" },
  { id: "wall", marker: "Coda", name: "The Wall", heading: "Every plate, *at once*" },
];
