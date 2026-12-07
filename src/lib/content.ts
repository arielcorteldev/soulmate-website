/**
 * content.ts — the selectors: raw content in, render-ready data out.
 *
 * This is the data-flow layer between content/*.ts and the components:
 *
 *   plates[] ──► getNumberedPlates() ──► NumberedPlate[] ──► getPlatesByRoom("table")
 *                     │
 *                     ├─ assigns no: "001", "002"… across ALL plates in array order
 *                     ├─ derives orientation from image.width / image.height
 *                     └─ builds label via formatPlateLabel()
 *                                          └─ uses formatPlateDate()
 *
 * Components call ONLY these functions. They never touch raw arrays,
 * never compute numbers or labels. Keep these functions pure:
 * same input → same output, no side effects. Purity matters here because
 * page.tsx (a Server Component) calls them at render time; a pure function
 * always produces the same HTML, so there's nothing to drift between
 * server and client.
 */
import { plates } from "@/content/plates";
import type { NumberedPlate, Plate, PhotoRoomId } from "@/content/types";

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

/**
 * Accepts "YYYY-MM" or "YYYY-MM-DD". The day group is optional `(?: ... )?`
 * because many memories only have a month. Anchored with ^ and $ so
 * something like "2025-03-14T10:00" is rejected instead of half-parsed.
 */
const DATE_PATTERN = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;

/**
 * One shared formatter instance. Creating an Intl.DateTimeFormat is
 * relatively expensive, so we build it once at module load and reuse it
 * for every plate. Locale is pinned to "en" (not the visitor's locale)
 * so labels read identically everywhere — it's a catalogue, not a UI
 * that should localise.
 */
const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" });

/**
 * Format "YYYY-MM" or "YYYY-MM-DD" as "Mar 2025".
 * Returns undefined when there's no date (or it's malformed), which lets
 * formatPlateLabel() simply drop that part of the label.
 *
 * Why not `new Date("2025-03")`? The JS spec parses date-only strings as
 * UTC midnight. Formatting that in a timezone behind UTC (e.g. US) rolls
 * it back to the last day of the PREVIOUS month → "Feb 2025". Building
 * the date from its parts with `new Date(year, monthIndex, 1)` creates it
 * in LOCAL time, so the month can never shift.
 */
export function formatPlateDate(date?: string): string | undefined {
  if (!date) return undefined;

  const match = DATE_PATTERN.exec(date.trim());
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]); // 1–12 as written by a human
  if (month < 1 || month > 12) return undefined;

  // JS months are 0-based (0 = Jan), hence `month - 1`. Day is fixed to 1
  // because the label only shows month + year.
  return monthYear.format(new Date(year, month - 1, 1));
}

/**
 * Build the catalogue label: "No. 003 — Mar 2025 — Cebu".
 * Skip any missing part cleanly — no dangling "—" separators.
 * (tableNote is NOT in the label; components show it on its own line in chili.)
 *
 * The trick: collect the parts in an array, drop the empty ones with
 * filter(Boolean), THEN join. Separators only ever appear between two
 * real values, so a plate with no date becomes "No. 001 — Maasin City".
 */
export function formatPlateLabel(no: string, plate: Plate): string {
  return [`No. ${no}`, formatPlateDate(plate.date), plate.place?.trim()]
    .filter(Boolean)
    .join(" — ");
}

/**
 * Classify an image by aspect ratio (width ÷ height).
 * The 0.9–1.1 band counts as "square" so a 1000×1050 crop isn't treated
 * as a portrait — layouts only care about clearly tall vs clearly wide.
 * width/height come for free from the static import (StaticImageData).
 */
function getOrientation(width: number, height: number): NumberedPlate["orientation"] {
  const ratio = width / height;
  if (ratio > 1.1) return "landscape";
  if (ratio < 0.9) return "portrait";
  return "square";
}

/* ------------------------------------------------------------------ */
/* Selectors                                                           */
/* ------------------------------------------------------------------ */

/**
 * Every plate, numbered and labelled, in array order.
 * - no: 1-based index, zero-padded to 3 digits ("001")
 * - orientation: derived from the image's real pixel dimensions
 * - label: built from the number + whatever date/place exist
 *
 * Numbering happens HERE, over the whole array, before any room filtering.
 * That's what keeps numbers global: plate 007 is "No. 007" whether you see
 * it in Room I or on The Wall.
 */
export function getNumberedPlates(): NumberedPlate[] {
  return plates.map((plate, index) => {
    // padStart turns 1 → "001", 12 → "012". Up to 999 plates fit.
    const no = String(index + 1).padStart(3, "0");

    return {
      ...plate, // keep every original field (id, room, image, alt, title…)
      no,
      label: formatPlateLabel(no, plate),
      orientation: getOrientation(plate.image.width, plate.image.height),
    };
  });
}

/**
 * Only the plates hanging in one room, keeping their global numbers.
 * Filters AFTER numbering (see above), so Room II might show 004, 009, 010
 * — gaps are expected; they're plates hanging in other rooms.
 */
export function getPlatesByRoom(room: PhotoRoomId): NumberedPlate[] {
  return getNumberedPlates().filter((plate) => plate.room === room);
}

/** Total plate count — the Overture loader counts up to this. */
export function getPlateCount(): number {
  return plates.length;
}
