/**
 * ElsewhereRoom.tsx — Room II, "Elsewhere".
 *
 * One layered collage of travel photos, with every place we've been set as
 * one huge serif line BEHIND it:
 *
 *   ┌──────────────────────────────────────────────────────┐
 *   │ ┌───────────┐             ┌───────────┐               │  back  (z-10, large)
 *   │ │  [Place one] · [Place│two] · [Place three] ────────── │  line  (z-0, behind all)
 *   │ └───────┌───┴──┐          └──┌─────┐──┘               │  mid   (z-20)
 *   │         └──────┘             └─────┘                  │  front (z-30, small)
 *   └──────────────────────────────────────────────────────┘
 *
 * Division of labour (same split as Room I):
 *   ElsewhereRoom (this file, Server Component): WHAT is shown. It decides
 *     each photo's slot, size and depth, rendered to HTML on the server.
 *   ElsewhereParallax (client component): HOW it moves. It reads
 *     `data-depth`, the reveal frames and the backdrop line from this
 *     markup and animates them.
 *
 * Depth and position are design choices, not facts about a photo, so they
 * live here and not in the selectors (the same rule as Room I's scatter).
 */
import type { CSSProperties } from "react";
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";
import { ElsewhereParallax } from "@/components/rooms/ElsewhereParallax";

interface ElsewhereRoomProps {
  room: Room;
  plates: DisplayPlate[];
  /** Place names for the backdrop line, from content/elsewhere.ts. */
  places: string[];
}

/* ------------------------------------------------------------------ */
/* The grid: overlap without absolute positioning                      */
/* ------------------------------------------------------------------ */

/**
 * How the collage is laid out, and why it's a grid:
 *
 * A CSS grid lets two items claim the SAME cells, and when they do they
 * simply overlap. So "photo B sits over the corner of photo A" is just
 * "B starts in a column and row that A also covers". The browser then
 * sizes the container to fit every item. No absolute positioning, so
 * nothing needs measuring and nothing can spill out of the section.
 *
 * The rows are 1cqw tall (1% of the collage's width, via the `@container`
 * wrapper). That's the key trick: a photo's height is also a fraction of
 * the collage's width (its column span × its aspect ratio). Both are in
 * the same unit, so the server can work out exactly how many rows a
 * photo covers without knowing the screen size:
 *
 *   rows = (span / columns) × 100 × (height / width)
 *
 *   e.g. a 3:4 portrait spanning 3 of 12 columns:
 *        (3/12) × 100 × (4/3) = 33.3  →  34 rows = 34% of the width
 *
 * Phone and desktop use different grids (6 vs 12 columns), so each slot
 * has a position for both.
 */
const COLUMNS = { mobile: 6, desktop: 12 } as const;

/** Where one photo hangs at one breakpoint. Rows are 1cqw each. */
interface Placement {
  /** First column (1-based, like CSS grid lines). */
  col: number;
  /** How many columns wide. This sets the photo's width. */
  span: number;
  /** First row, i.e. distance from the collage's top in % of its width. */
  row: number;
}

interface Slot {
  /**
   * 0 = back (large, slowest), 1 = mid, 2 = front (small, fastest).
   * Front photos are kept smaller on purpose: in real depth, what's near
   * moves fastest past you, and small + fast reads as "close" without
   * covering the photos behind it.
   */
  depth: 0 | 1 | 2;
  mobile: Placement;
  desktop: Placement;
}

/**
 * The hand-tuned composition: photo 1 takes slot 1, photo 2 takes slot 2,
 * and so on. Each slot overlaps a corner of the one before it, alternating
 * sides, so the eye zig-zags down the room.
 *
 * With more than 7 photos the pattern repeats further down (CYCLE_ROWS).
 */
const SLOTS: Slot[] = [
  { depth: 0, mobile: { col: 1, span: 4, row: 1 }, desktop: { col: 1, span: 5, row: 1 } },
  { depth: 1, mobile: { col: 4, span: 3, row: 70 }, desktop: { col: 5, span: 3, row: 18 } },
  { depth: 0, mobile: { col: 1, span: 4, row: 125 }, desktop: { col: 8, span: 5, row: 6 } },
  { depth: 2, mobile: { col: 4, span: 3, row: 200 }, desktop: { col: 11, span: 2, row: 50 } },
  { depth: 0, mobile: { col: 2, span: 4, row: 255 }, desktop: { col: 2, span: 5, row: 66 } },
  { depth: 1, mobile: { col: 1, span: 3, row: 330 }, desktop: { col: 6, span: 3, row: 70 } },
  { depth: 2, mobile: { col: 4, span: 3, row: 385 }, desktop: { col: 9, span: 3, row: 80 } },
];
// Tuned for the real set, which is almost all 3:4 portraits. A 3:4
// portrait is this many rows tall, per width:
//
//   mobile (6 cols):   span 4 → 89 rows   span 3 → 67 rows
//   desktop (12 cols): span 5 → 56 rows   span 3 → 34 rows   span 2 → 23 rows
//
// Each slot starts so that it only catches a CORNER of the photo before
// it (about 10–15 rows × 1 column). Portraits are tall, so a bigger
// overlap would hide the face of the photo underneath.

/**
 * How far down (in rows) the composition repeats when there are more
 * photos than slots. Photo 8 reuses slot 1's shape, shifted down by one
 * cycle, so the collage keeps working whatever the photo count.
 *
 * Mobile: 440, so the next cycle's first photo catches the corner of the
 * last one (slot 7 ends at row 452), and the zig-zag carries on.
 * Desktop: 125, just past the lowest photo (slot 5 ends at row 122), so
 * the next cycle's large back photo doesn't land on top of it.
 */
const CYCLE_ROWS = { mobile: 440, desktop: 125 } as const;

/**
 * Stacking order per depth. Full class names in a lookup, not built from
 * strings, so Tailwind's scanner finds them (same reason as Room I's
 * LIFT_CLASSES). z-0 is the backdrop line, so every photo sits above it.
 */
const DEPTH_Z = ["z-10", "z-20", "z-30"] as const;

/** Rows a photo covers: its height as a % of the collage's width. */
function rowSpan(plate: DisplayPlate, span: number, columns: number): number {
  const widthPercent = (span / columns) * 100;
  // Math.ceil: round UP, so the grid always reserves at least the
  // photo's full height. Rounding down could let the last photo
  // overhang the section's bottom edge.
  return Math.ceil(widthPercent * (plate.image.height / plate.image.width));
}

/**
 * The grid position of photo `index`, as CSS custom properties.
 *
 * Why variables instead of Tailwind classes: the numbers are computed
 * per photo, and Tailwind only generates classes it can find written out
 * in the source. So the numbers go into variables (inline style), and
 * one fixed set of classes reads them (see the className in the JSX):
 *
 *   style:     --col: 3; --span: 4; --row: 48; --rows: 89; (and --md-*)
 *   className: [grid-column:var(--col)/span_var(--span)] …
 */
function placementVars(plate: DisplayPlate, index: number): CSSProperties {
  const slot = SLOTS[index % SLOTS.length];
  // 0 for photos 1–7, 1 for photos 8–14, …: which repeat of the layout.
  const cycle = Math.floor(index / SLOTS.length);

  return {
    "--col": slot.mobile.col,
    "--span": slot.mobile.span,
    "--row": slot.mobile.row + cycle * CYCLE_ROWS.mobile,
    "--rows": rowSpan(plate, slot.mobile.span, COLUMNS.mobile),
    "--md-col": slot.desktop.col,
    "--md-span": slot.desktop.span,
    "--md-row": slot.desktop.row + cycle * CYCLE_ROWS.desktop,
    "--md-rows": rowSpan(plate, slot.desktop.span, COLUMNS.desktop),
    // React's CSSProperties type doesn't list custom properties
    // ("--anything"), so this tells TypeScript the object is a valid style.
  } as CSSProperties;
}

/**
 * The `sizes` hint for one photo: its width as a share of the screen.
 * Each slot has its own width, so a small front photo doesn't download
 * a file sized for a large back one. Rounded up to whole vw, slightly
 * generous (it ignores the side padding), so it never picks a file
 * that's too small.
 */
function sizesFor(index: number): string {
  const slot = SLOTS[index % SLOTS.length];
  const mobile = Math.ceil((slot.mobile.span / COLUMNS.mobile) * 100);
  const desktop = Math.ceil((slot.desktop.span / COLUMNS.desktop) * 100);
  return `(min-width: 768px) ${desktop}vw, ${mobile}vw`;
}

export function ElsewhereRoom({ room, plates, places }: ElsewhereRoomProps) {
  return (
    <RoomSection room={room}>
      {plates.length > 0 && (
        // Full-bleed wrapper: the negative margins cancel RoomSection's side
        // padding, so the backdrop line runs edge to edge of the screen
        // instead of stopping at the text column.
        //
        // overflow-x-clip: the line is far wider than the screen (and will
        // drift sideways in ElsewhereParallax). `clip` cuts it off at the edges without
        // creating a scroll container. `overflow-x: hidden` would, and that
        // forces overflow-y to scroll too, which breaks ScrollTrigger and
        // could clip the parallax. This keeps the "no horizontal overflow,
        // ever" rule.
        //
        // ElsewhereParallax renders this wrapper div and animates what's
        // inside it; everything below is still rendered here, on the server.
        <ElsewhereParallax className="relative -mx-4 mt-16 overflow-x-clip md:-mx-20 md:mt-24">
          {/* The backdrop line, in two boxes:

                track (absolute, inset-0) = as tall as the whole collage
                └─ line (sticky, top 30svh) = rides along inside the track

              Why sticky: the collage is several screens tall. A line at a
              fixed spot would scroll away after the first screen. Sticky
              holds it at 30% of the screen for as long as the track (the
              collage) is passing by, then lets it leave with the room. So
              the names stay behind the photos for the room's whole length.
              Sticky still works here because the wrapper's overflow is
              `clip`, not `hidden` (hidden would break it).

              - aria-hidden: decorative. Screen readers get the same names
                from the sr-only text below, read once, without separators.
              - z-0 + the photos' z-10..30: always behind every photo.
              - text-paper-line: a whisper of grey on paper. It's texture,
                not reading text, so it doesn't need AA contrast.
              - whitespace-nowrap: one unbroken line, however long.
              - data-elsewhere-backdrop: the hook ElsewhereParallax drifts
                sideways. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
            <p
              data-elsewhere-backdrop
              className="sticky top-[30svh] whitespace-nowrap pl-4 font-serif text-[clamp(6rem,26vw,22rem)] leading-none text-paper-line italic md:pl-20"
            >
              {places.join(" · ")}
            </p>
          </div>
          <p className="sr-only">{places.join(", ")}</p>

          {/* @container makes this div the reference box for cqw units, so
              1cqw = 1% of the collage's own width (inside the padding),
              which is what the row math above assumes. */}
          <div className="@container px-4 md:px-20">
            <div className="grid grid-cols-6 auto-rows-[1cqw] md:grid-cols-12">
              {plates.map((plate, index) => {
                const depth = SLOTS[index % SLOTS.length].depth;
                return (
                  // Outer frame: owns the grid position and the depth.
                  //   - self-start: hug the top of the slot rather than
                  //     stretch, so the photo keeps its own height.
                  //   - relative: z-index only applies to positioned items.
                  //   - data-depth: ElsewhereParallax moves this element at its
                  //     depth's parallax speed.
                  <div
                    key={plate.id}
                    data-depth={depth}
                    style={placementVars(plate, index)}
                    className={`relative self-start [grid-column:var(--col)/span_var(--span)] [grid-row:var(--row)/span_var(--rows)] md:[grid-column:var(--md-col)/span_var(--md-span)] md:[grid-row:var(--md-row)/span_var(--md-rows)] ${DEPTH_Z[depth]}`}
                  >
                    {/* Inner frame: ElsewhereParallax uncovers this with a
                        clip-path mask. It's a separate element so the reveal
                        (clip) and the parallax (transform on the outer
                        frame) never fight over the same element's styles.

                        motion-safe:[clip-path:inset(100%_0_0_0)] is the
                        CLOSED mask, already in the server HTML, so the photo
                        never flashes on screen before the JS opens it (same
                        pattern as the Overture grid). motion-safe: means it
                        only applies when Reduce Motion is off, so a
                        reduced-motion visitor never gets a hidden photo
                        that nothing will open. */}
                    <div data-elsewhere-reveal className="motion-safe:[clip-path:inset(100%_0_0_0)]">
                      <PlateImage plate={plate} sizes={sizesFor(index)} className="h-auto w-full" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ElsewhereParallax>
      )}
    </RoomSection>
  );
}
