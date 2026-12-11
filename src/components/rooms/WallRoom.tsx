/**
 * WallRoom.tsx — the Wall: every photo in the archive, the last room.
 *
 *   ┌──────────────────────────────┐
 *   │ [Marker] · [Room name]       │  RoomSection: marker + heading, on Night
 *   │ [Heading]                    │  ← Night above the stage: she scrolls here
 *   ├──────────────────────────────┤ ─┐
 *   │ ▫  ▭   ▫    ▭  ▫   ▭   ▫    │  │ the STAGE: a window 75svh tall,
 *   │   ▭  The archive is      ▫  │  │ full width, overflow hidden
 *   │ ▫    *still open*.   ▭      │  │
 *   │   ▫   ▭    ▫   ▭    ▫   ▭   │  │ the CANVAS behind it is several
 *   ├──────────────────────────────┤ ─┘ screens wide and tall, and she
 *   │ drag to wander               │    drags it around (WallDrag)
 *   │ [Colophon line]              │  ← Night below the stage
 *   └──────────────────────────────┘    end of page
 *
 * Two layers inside the stage, back to front:
 *   canvas  the 86 prints, scattered on a loose grid (moves)
 *   line    "The archive is still open." (fixed, never moves, never
 *           catches a touch: pointer-events-none)
 *
 * This file is a Server Component: it decides WHERE every print hangs and
 * renders it to HTML. The drag lives in a small client wrapper, WallDrag,
 * which finds the stage and canvas through the data-wall-* attributes
 * below. So the 86 images stay server-rendered and only the drag ships JS.
 *
 * The photos carry no text (CLAUDE.md). The line belongs to the ROOM, like
 * Room II's place names: it floats over the whole wall, never under or on
 * one particular photo.
 */
import Image from "next/image";
import type { Room, Wall, WallPlate } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { Heading } from "@/components/ui/Heading";
import { WallDrag } from "@/components/rooms/WallDrag";

interface WallRoomProps {
  room: Room;
  plates: WallPlate[];
  wall: Wall;
}

/* ------------------------------------------------------------------ */
/* Placement: a loose grid, shuffled, the same on every visit           */
/* ------------------------------------------------------------------ */

/**
 * Columns in the grid. Rows follow from the photo count, so adding photos
 * makes the wall taller, never more crowded.
 *
 * 10 columns × 9 rows = 90 cells for 86 photos today.
 */
const COLUMNS = 10;

/**
 * Each cell is 4:5 (taller than wide), so a portrait print at the biggest
 * size still fits inside its cell and prints never overlap:
 *
 *   biggest print: 0.82 of the cell's width, 3:4 portrait
 *   → height 0.82 × 4/3 ≈ 1.09 cell widths  <  1.25 (the cell's height)
 */
const CELL_ASPECT = 5 / 4; // cell height ÷ cell width

/**
 * Print widths, as a fraction of their cell's width. Three sizes give the
 * wall the same "mixed prints" rhythm as Room I's mixed plates.
 */
const PRINT_SIZES = [0.56, 0.7, 0.82] as const;

/**
 * A tiny deterministic hash (djb2), the same one Room I uses for its
 * scatter (see TableRoom.tsx for the full story). It turns an id into a
 * number that looks random but is identical on every visit AND on server
 * and browser, so there's no hydration mismatch. Math.random() would give
 * a different wall on every load.
 *
 * `salt` lets one id produce several independent "random" numbers (size,
 * jitter x, jitter y) instead of all of them moving together.
 */
function hash(id: string, salt = ""): number {
  const s = salt + id;
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** A hash mapped to the range -1…1, for jitter in both directions. */
function signed(id: string, salt: string): number {
  return ((hash(id, salt) % 2001) - 1000) / 1000;
}

interface PlacedPrint {
  plate: WallPlate;
  /** Centre of the print, as % of the canvas width / height. */
  left: number;
  top: number;
  /** Print width as % of the canvas width. Height follows the photo. */
  width: number;
}

/**
 * Shuffle, then drop each print into its cell with a little jitter.
 *
 *   1. Shuffle: sort by hash(id). Without it, the wall would read in
 *      content order (all of Room I, then Room II…) in neat bands. The
 *      shuffle mixes the rooms, and because it's a hash of the id, a
 *      photo keeps its spot when others are added.
 *   2. Grid: print i sits in cell (i % COLUMNS, floor(i / COLUMNS)).
 *   3. Jitter: nudge the print off the cell's centre by up to 70% of the
 *      space it has left over, so it never crosses into a neighbour.
 *
 *   ┌───────────┐
 *   │   ┌───┐ ← │  free space = (1 − print width) / 2 per side;
 *   │   │   │   │  jitter moves within 70% of it
 *   │   └───┘   │
 *   └───────────┘
 */
function placePrints(plates: WallPlate[]): { prints: PlacedPrint[]; rows: number } {
  const shuffled = [...plates].sort((a, b) => hash(a.id) - hash(b.id));
  const rows = Math.ceil(shuffled.length / COLUMNS);

  const prints = shuffled.map((plate, i) => {
    const col = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const size = PRINT_SIZES[hash(plate.id, "size") % PRINT_SIZES.length];

    // Free space around the print inside its cell, per side, in cells.
    // Horizontal is easy (widths are in cell widths). Vertically the cell
    // is CELL_ASPECT tall, and the print is as tall as its photo's shape.
    const printHeight = size * (plate.image.height / plate.image.width); // in cell widths
    const freeX = (1 - size) / 2;
    const freeY = Math.max(0, (CELL_ASPECT - printHeight) / 2) / CELL_ASPECT; // in cell heights

    return {
      plate,
      left: ((col + 0.5 + signed(plate.id, "x") * freeX * 0.7) / COLUMNS) * 100,
      top: ((row + 0.5 + signed(plate.id, "y") * freeY * 0.7) / rows) * 100,
      width: (size / COLUMNS) * 100,
    };
  });

  return { prints, rows };
}

export function WallRoom({ room, plates, wall }: WallRoomProps) {
  const { prints, rows } = placePrints(plates);

  return (
    <RoomSection room={room} tone="night">
      {/*
        The stage: the window onto the wall, and the drag's bounds. 75svh,
        not a full screen, on purpose: on iPhone a drag inside the stage
        moves the WALL, so there must always be a band of Night above or
        below it where a swipe still scrolls the page. Otherwise she'd be
        stuck on it.

        -mx-4 md:-mx-20 cancels RoomSection's side padding, so the stage
        runs edge to edge without overflowing. select-none and
        [-webkit-touch-callout:none] stop text selection and the iOS
        long-press "Save image" sheet from interrupting a drag.
      */}
      <WallDrag>
        <div
          data-wall-stage=""
          className="relative -mx-4 mt-16 h-[75svh] select-none overflow-hidden [-webkit-touch-callout:none] md:-mx-20 md:mt-24"
        >
          {/*
          The canvas: far bigger than the stage, centred on it.

          Width is in vw so the prints have a sensible size on each screen:
            phone   340vw → a cell is 34vw, the biggest print ≈ 28vw
            desktop 160vw → a cell is 16vw, the biggest print ≈ 13vw
          Its height comes from aspect-ratio (columns : rows × CELL_ASPECT),
          so the cells stay 4:5 at every width.

          Centring uses left/top 50% plus Tailwind's -translate-*. In
          Tailwind v4 those set the CSS `translate` property, which is
          separate from `transform`, so GSAP's drag (which writes
          `transform`) adds to it instead of overwriting it.
        */}
          <div
            data-wall-canvas=""
            className="absolute left-1/2 top-1/2 w-[340vw] -translate-x-1/2 -translate-y-1/2 md:w-[160vw]"
            style={{ aspectRatio: `${COLUMNS} / ${rows * CELL_ASPECT}` }}
          >
            {prints.map(({ plate, left, top, width }) => (
              <Image
                key={plate.id}
                src={plate.image}
                alt={plate.alt}
                // Biggest print ≈ 28vw on phones and 13vw on desktop (see the
                // canvas above), so the browser never fetches a big file for
                // a small print. Lazy by default: only prints near the
                // screen load, which matters with 86 of them.
                sizes="(min-width: 768px) 13vw, 28vw"
                placeholder="blur"
                // Stops the browser's own "drag the image out" ghost, which
                // would hijack the wall's drag on desktop.
                draggable={false}
                // translate -50% centres the print on its (left, top) point.
                // h-auto keeps the photo's own shape: prints are never cropped.
                className="absolute h-auto -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${left}%`, top: `${top}%`, width: `${width}%` }}
              />
            ))}
          </div>

          {/*
          The line, fixed in the middle of the stage, above the canvas.
          pointer-events-none: touches and clicks fall through to the wall,
          so dragging works even when it starts on the words.

          The radial Night glow behind it keeps the paper text readable
          (AA contrast) whatever photo drifts underneath.
        */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="bg-[radial-gradient(closest-side,var(--color-night)_40%,transparent)] px-16 py-20">
              <Heading
                text={wall.line}
                // h3: it sits under the room's own h2 heading.
                level="h3"
                className="max-w-[12ch] text-center text-[clamp(2.5rem,7vw,6rem)]"
              />
            </div>
          </div>
        </div>
      </WallDrag>

      {/* The gesture hint, then the colophon: the last words on the page. */}
      <p className="label mt-4 text-paper-line">drag to wander</p>
      <p className="label mt-16 text-paper-line md:mt-24">{wall.colophon}</p>
    </RoomSection>
  );
}
