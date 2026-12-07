/**
 * format.ts — tiny display formatters shared by server AND client code.
 *
 * Why a separate file: a Server Component can't call a plain function
 * exported from a "use client" module (it becomes a client reference, not
 * callable on the server). A module with no "use client" can be imported
 * from both sides, so the server's first render and the client's animation
 * frames format numbers identically.
 */

/**
 * Catalogue-style plate count: 13 → "013", 7 → "007".
 * Three digits, so the number keeps the same width while the Overture
 * loader counts up (paired with tabular numerals in the CSS).
 */
export function padPlateCount(count: number): string {
  return String(count).padStart(3, "0");
}
