/**
 * motion.ts — small helpers that decide HOW MUCH motion a device gets.
 *
 * The visual direction says mobile is re-choreographed, not shrunk:
 *   - touch devices: no Lenis, lighter parallax, pins ≤ 1 screen
 *   - "Reduce Motion" users: same rooms, no scroll animation at all
 *
 * Components ask these questions instead of sniffing user agents.
 * We use media queries because they describe capabilities, which is
 * what actually matters (an iPad with a mouse should get hover effects).
 */

/** True when the primary pointer is a finger (phones, most tablets). */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

/** True when the user turned on "Reduce Motion" in their OS settings. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Media-query strings for gsap.matchMedia().
 * gsap.matchMedia() runs a setup function only while a query matches and
 * auto-reverts the animations when it stops matching (e.g. rotating a
 * tablet or toggling Reduce Motion). Using these shared strings keeps
 * every room's breakpoints identical.
 */
export const MQ = {
  /** Full choreography: mouse/trackpad, motion allowed, wide screen. */
  desktop: "(min-width: 768px) and (hover: hover) and (prefers-reduced-motion: no-preference)",
  /**
   * Touch choreography: phones and touch tablets, motion allowed.
   *
   * Written as a media query LIST: two full queries joined by a top-level
   * comma, where the comma means OR:
   *
   *   (narrow AND motion OK)  ,  (no hover AND motion OK)
   *
   * Don't "simplify" it to `((max-width: 767px), (hover: none)) and …`.
   * A comma is only allowed BETWEEN whole queries, never inside
   * parentheses. Browsers treat that version as invalid, and an invalid
   * media query silently becomes `not all`: it never matches, on any
   * device, with no error. That's exactly the bug this once had: no touch
   * choreography ever ran, and Room II's photos stayed masked on phones.
   *
   * `((max-width: 767px) or (hover: none)) and …` would also be valid, but
   * `or` is newer syntax (Media Queries Level 4). The list form works in
   * every browser, including older iOS Safari.
   *
   * Together with `desktop` it covers every motion-allowed screen exactly
   * once: wide + hover → desktop; narrow, or no hover → touch.
   */
  touch:
    "(max-width: 767px) and (prefers-reduced-motion: no-preference), (hover: none) and (prefers-reduced-motion: no-preference)",
  /**
   * Any device, motion allowed. For animations that are the same on every
   * screen (the Overture intro). It only flips when Reduce Motion is
   * toggled, so resizing a window never makes the intro replay the way
   * crossing the desktop/touch breakpoint would.
   */
  motion: "(prefers-reduced-motion: no-preference)",
  /** Static: the OS asked for reduced motion. */
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

/** Parallax strength multiplier — the "~40% on mobile" rule. */
export const PARALLAX_STRENGTH = { desktop: 1, touch: 0.4 } as const;
