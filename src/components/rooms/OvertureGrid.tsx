/**
 * OvertureGrid.tsx — the Overture's grid of photos (Server Component).
 *
 * A still, one-screen grid of scattered plates at mixed sizes: no scroll,
 * no drag, nothing to tap. OvertureRoom layers it between the section's
 * ink and the names, and OvertureIntro reveals it as beat ③.
 *
 * HOW THE SCATTER WORKS
 *
 * The screen is divided into an invisible grid of equal cells:
 *
 *   portrait (phones): 6 cols × 12 rows    landscape: 12 cols × 8 rows
 *
 * Each SLOT claims a rectangle of cells (its grid-area), and each slot
 * nudges its photo into one corner or side of that rectangle (align). Big
 * rectangles give big photos, small ones small, and the varied alignment
 * keeps the edges from lining up into a contact sheet:
 *
 *   ┌─ slot (grid-area) ─┐
 *   │                    │
 *   │ ┌──────┐           │   align "items-end justify-start" =
 *   │ │photo │           │   photo sits bottom-left of its slot
 *   └─┴──────┴───────────┘
 *
 * The photo is NEVER cropped. It's a plain <img> at its natural ratio,
 * shrunk with max-width/max-height 100% until it fits its slot. So the
 * whole grid always fits one screen, whatever shapes the photos are.
 *
 * The middle rows are left EMPTY in both tables: that's where the names
 * come back as the title, on clean ink (readable, AA contrast).
 *
 * Why the layout lives here and not in the selectors or content: like
 * Room I's heights and scatter, these are design choices, not facts about
 * a photo (see CLAUDE.md "Who computes what").
 */
import Image from "next/image";
import type { OverturePlate } from "@/content/types";

/**
 * One slot, with a rectangle for each screen shape.
 * [row, col, rowSpan, colSpan], counted from 1 like CSS grid lines.
 */
type Area = [row: number, col: number, rowSpan: number, colSpan: number];

interface Slot {
  /** Rectangle on the 6 × 12 portrait grid. */
  portrait: Area;
  /** Rectangle on the 12 × 8 landscape grid. */
  landscape: Area;
  /**
   * Where the photo sits inside its rectangle. Written out as full
   * Tailwind classes (not built from parts like `items-${x}`): Tailwind
   * only generates CSS for class names it finds spelled out in the source.
   */
  align: string;
}

/**
 * The 12 slots, in FILL order: photo 1 takes slot 1, and so on.
 *
 * The order alternates top / bottom (and left / right on landscape), so
 * whether there are 8 photos or 12, the filled slots are spread across
 * the screen instead of piling up in one corner.
 *
 * Exact cell maps (a number = that slot's cell, · = empty ink):
 *
 *   portrait 6 × 12          landscape 12 × 8
 *    1  1 11  5  5  5         1  1  ·  5  5  ·  9  9  ·  3  3  3
 *    1  1 11  5  5  5         1  1  ·  5  5  ·  9  9  ·  3  3  3
 *    1  1  7  7  3  3         1  1  ·  5  5  · 12 12 12  3  3  3
 *    9  9  7  7  3  3         4  4  4  ·  ·  ·  ·  ·  ·  7  7  ·  ← names
 *    9  9  7  7  3  3         4  4  4  ·  ·  ·  ·  ·  ·  7  7  ·  ← names
 *    ·  ·  ·  ·  ·  ·  ← names  4  4  4  6  6  6 11  ·  ·  7  7  ·
 *    ·  ·  ·  ·  ·  ·  ← names  8  8  ·  6  6  6 11  2  2  · 10 10
 *    4  4 10  2  2  2         8  8  ·  6  6  6  ·  2  2  · 10 10
 *    4  4 10  2  2  2
 *    6  6  6  2  2  2
 *    6  6  6  8  8 12
 *    6  6  6  8  8 12
 *
 * Slots 11 and 12 are the small accents, filled only when there are 11+
 * photos. Edit a slot's numbers below and this map with it.
 */
const SLOTS: Slot[] = [
  { portrait: [1, 1, 3, 2], landscape: [1, 1, 3, 2], align: "items-end justify-start" },
  { portrait: [8, 4, 3, 3], landscape: [7, 8, 2, 2], align: "items-start justify-end" },
  { portrait: [3, 5, 3, 2], landscape: [1, 10, 3, 3], align: "items-center justify-end" },
  { portrait: [8, 1, 2, 2], landscape: [4, 1, 3, 3], align: "items-start justify-center" },
  { portrait: [1, 4, 2, 3], landscape: [1, 4, 3, 2], align: "items-start justify-end" },
  { portrait: [10, 1, 3, 3], landscape: [6, 4, 3, 3], align: "items-end justify-start" },
  { portrait: [3, 3, 3, 2], landscape: [4, 10, 3, 2], align: "items-end justify-center" },
  { portrait: [11, 4, 2, 2], landscape: [7, 1, 2, 2], align: "items-end justify-end" },
  { portrait: [4, 1, 2, 2], landscape: [1, 7, 2, 2], align: "items-center justify-start" },
  { portrait: [8, 3, 2, 1], landscape: [7, 11, 2, 2], align: "items-start justify-center" },
  { portrait: [1, 3, 2, 1], landscape: [6, 7, 2, 1], align: "items-center justify-center" },
  { portrait: [11, 6, 2, 1], landscape: [3, 7, 1, 3], align: "items-end justify-start" },
];

/** [row, col, rowSpan, colSpan] → the CSS grid-area shorthand
 *  "row-start / col-start / row-end / col-end", e.g. "1 / 1 / span 3 / span 2". */
function toGridArea([row, col, rowSpan, colSpan]: Area): string {
  return `${row} / ${col} / span ${rowSpan} / span ${colSpan}`;
}

export function OvertureGrid({ plates }: { plates: OverturePlate[] }) {
  // More photos than slots? Show the first 12 rather than overflow the
  // screen. (overture.ts's header says the grid takes 8–12.)
  const placed = plates.slice(0, SLOTS.length);

  return (
    // The full-screen grid. Fixed column and row COUNTS whose sizes stretch
    // to fill the screen (each track is 1fr), switched by the `landscape:`
    // variant (the `orientation: landscape` media query). Padding keeps
    // plates off the screen edges; the gap keeps neighbours from touching.
    <div className="grid h-full w-full grid-cols-6 grid-rows-12 gap-3 p-4 landscape:grid-cols-12 landscape:grid-rows-8 landscape:gap-4 landscape:p-8">
      {placed.map((plate, i) => {
        const slot = SLOTS[i];
        return (
          <div
            key={plate.id}
            // Both rectangles travel as CSS variables, and the class picks
            // one per screen shape. (Same trick as OvertureRoom's old
            // --plate-ratio: an inline style can't hold a media query, but
            // a class can, and it can read a variable set inline.)
            //   - min-h-0 / min-w-0: grid items default to min-size "auto",
            //     which lets a big photo stretch its row past 1fr. Zero lets
            //     the cell stay its grid size so the photo shrinks to it.
            //   - flex + slot.align: pushes the photo into its corner.
            className={`flex min-h-0 min-w-0 [grid-area:var(--p-area)] landscape:[grid-area:var(--l-area)] ${slot.align}`}
            style={
              {
                "--p-area": toGridArea(slot.portrait),
                "--l-area": toGridArea(slot.landscape),
              } as React.CSSProperties
            }
          >
            {/* No `fill` here, unlike the old full-bleed opener: the static
                import gives width/height, so the <img> keeps its natural
                ratio. h-auto w-auto + max-h-full max-w-full shrink it until
                BOTH sides fit the cell, without distorting or cropping.
                (The cell has a definite size because its grid rows/cols do,
                so the 100% maxima resolve.)

                - data-overture-plate: the hook OvertureIntro uses to
                  reveal each plate.
                - motion-safe:[clip-path:inset(100%_0_0_0)]: the plate's
                  starting state, cut away from the top until nothing is
                  left. Beat ③ animates it to inset(0) so it uncovers
                  upward. It's CSS, so the plate is hidden from the very
                  first paint; it must match PLATE_HIDDEN in
                  OvertureIntro.tsx. Under Reduce Motion there's no clip:
                  the whole grid crossfades instead (see OvertureRoom).
                - loading="eager": the plates are on the first screen, hidden
                  only by a clip, so load them right away. They have ~3.6s
                  (beats ① and ②) to arrive before beat ③ shows them.
                - sizes: the largest slot is half a portrait screen wide, or
                  a quarter of a landscape one. The browser picks a file
                  from the srcset to match, instead of the full original. */}
            <Image
              data-overture-plate
              src={plate.image}
              alt={plate.alt}
              loading="eager"
              placeholder="blur"
              sizes="(orientation: landscape) 25vw, 50vw"
              className="h-auto max-h-full w-auto max-w-full motion-safe:[clip-path:inset(100%_0_0_0)]"
            />
          </div>
        );
      })}
    </div>
  );
}
