/**
 * content.ts — YOUR SLICE. The selectors: raw content in, render-ready data out.
 *
 * This is the data-flow layer between content/*.ts and the components:
 *
 *   plates[] ──► getNumberedPlates() ──► NumberedPlate[] ──► getPlatesByRoom("table")
 *                     │
 *                     ├─ assigns no: "001", "002"… across ALL plates in array order
 *                     ├─ derives orientation from image.width / image.height
 *                     └─ builds label via formatPlateLabel()
 *
 * Components call ONLY these functions. They never touch raw arrays,
 * never compute numbers or labels. Keep these functions pure:
 * same input → same output, no side effects.
 *
 * The stubs below return empty results so the site builds and renders
 * empty rooms. Replace each TODO with a real implementation.
 */
import { plates } from "@/content/plates";
import type { NumberedPlate, Plate, PhotoRoomId } from "@/content/types";

/**
 * Format "YYYY-MM" or "YYYY-MM-DD" as "Mar 2025".
 * Return undefined when there's no date.
 *
 * Hint: build a Date from the parts, then use
 * Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).
 * Watch out: new Date("2025-03") parses as UTC midnight, which can roll
 * back to the previous month in some timezones. Building it as
 * new Date(year, month - 1, 1) avoids that.
 */
export function formatPlateDate(date?: string): string | undefined {
  // TODO(Ariel): implement
  void date;
  return undefined;
}

/**
 * Build the catalogue label: "No. 003 — Mar 2025 — Cebu".
 * Skip any missing part cleanly — no dangling "—" separators.
 * (tableNote is NOT in the label; components show it on its own line in chili.)
 */
export function formatPlateLabel(no: string, plate: Plate): string {
  // TODO(Ariel): implement
  void plate;
  return `No. ${no}`;
}

/**
 * Every plate, numbered and labelled, in array order.
 * - no: 1-based index, zero-padded to 3 digits ("001")
 * - orientation: width/height ratio > 1.1 → "landscape",
 *   < 0.9 → "portrait", otherwise "square"
 */
export function getNumberedPlates(): NumberedPlate[] {
  // TODO(Ariel): implement (map over `plates`)
  void plates;
  return [];
}

/** Only the plates hanging in one room, keeping their global numbers. */
export function getPlatesByRoom(room: PhotoRoomId): NumberedPlate[] {
  // TODO(Ariel): implement (filter getNumberedPlates())
  void room;
  return [];
}

/** Total plate count — the Overture loader counts up to this. */
export function getPlateCount(): number {
  return plates.length;
}
