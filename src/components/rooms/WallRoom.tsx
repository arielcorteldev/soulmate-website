/**
 * WallRoom.tsx — the Wall: every photo in the archive, the last room.
 *
 *   ┌──────────────────────────────┐
 *   │ [Marker] · [Room name]       │  RoomSection: marker + heading, on paper
 *   │ [Heading]                    │  ← paper above the stage: she scrolls here
 *   ├──────────────────────────────┤ ─┐
 *   │ ▫  ▭   ▫    ▭  ▫   ▭   ▫    │  │ the STAGE: a window 75svh tall,
 *   │   ▭  The archive is      ▫  │  │ full width, overflow hidden
 *   │ ▫    *still open*.   ▭      │  │
 *   │   ▫   ▭    ▫   ▭    ▫   ▭   │  │ the CANVAS behind it is several
 *   ├──────────────────────────────┤ ─┘ screens wide and tall, and she
 *   │ drag to wander               │    drags it around (WallDrag)
 *   │ [Colophon line]              │  ← paper below the stage
 *   └──────────────────────────────┘    end of page
 *
 * Two layers inside the stage, back to front:
 *   canvas  the 86 prints, scattered on a loose grid (moves)
 *   line    "The archive is still open." (fixed, never moves, never
 *           catches a touch: pointer-events-none)
 *
 * This file is a Server Component: it decides WHERE every print hangs and
 * renders it to HTML. Two small client wrappers add the motion, finding
 * their elements through the data-wall-* attributes below:
 *
 *   WallReveal   the arrival: the stage unmasks once, then the line fades in
 *   └─ WallDrag  the drag: she moves the canvas around inside the stage
 *
 * So the 86 images stay server-rendered and only the motion ships JS.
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
import { WallReveal } from "@/components/rooms/WallReveal";

interface WallRoomProps {
  room: Room;
  plates: WallPlate[];
  wall: Wall;
}

/* ------------------------------------------------------------------ */
/* Placement: an even scatter, no grid, the same on every visit         */
/* ------------------------------------------------------------------ */

/*
 * Units: everything below is measured in CANVAS WIDTHS. The canvas is
 * 1 unit wide and `height` units tall, so the maths doesn't care whether
 * the canvas is 340vw (phone) or 160vw (desktop); CSS scales it.
 */

/**
 * How much canvas each print gets, in canvas-widths². The canvas height
 * is (photo count × this), so adding photos makes the wall taller, never
 * more crowded. 86 photos × 0.0145 ≈ 1.25 → the canvas is a quarter
 * taller than it is wide.
 *
 * Tuned by simulation: at 0.0128 (the old grid's density) the last prints
 * couldn't always find a clear spot and some overlapped; at 0.0145 none
 * do, and the gaps between prints still read as a wall, not a sparse field.
 */
const AREA_PER_PRINT = 0.0145;

/**
 * The three print sizes, given as the width a 3:4 portrait print would
 * have, as a fraction of the canvas width:
 *   phone   (340vw canvas) → ≈ 17vw, 23vw, 29vw
 *   desktop (160vw canvas) → ≈  8vw, 11vw, 14vw
 * Three sizes give the wall the same "mixed prints" rhythm as Room I's
 * mixed plates.
 *
 * Other shapes get the same AREA, not the same width (see printWidth), so
 * a tall 9:16 phone photo doesn't tower over everything at its size.
 */
const PRINT_SIZES = [0.05, 0.068, 0.086] as const;

/** The shape PRINT_SIZES is measured on: 3:4 portrait (height ÷ width). */
const BASE_RATIO = 4 / 3;

/**
 * Spots tried per print. More tries = a more even spread (each print has
 * more chances to find a roomy spot). Tested on the real photos against
 * 50 different shuffles: 100 tries still let an overlap through 12 times,
 * 200 never did. It's server-side work, so the extra tries cost nothing
 * on her phone.
 */
const CANDIDATES = 200;

/** Minimum gap between a print and the canvas edge, so none touch it. */
const EDGE = 0.012;

/**
 * A tiny deterministic hash (djb2). It turns an id into a number that
 * looks random but is identical on every visit AND on server and browser,
 * so there's no hydration mismatch. Math.random() would give a different
 * wall on every load.
 *
 * Plain djb2 gives numbered ids ("…-1", "…-2") hashes exactly 1 apart,
 * because the last character is added straight on. That's fine here: the
 * hash only seeds seededRandom below, which scrambles it, and the shuffle
 * was checked on the real photos (no clumping by room).
 */
function hash(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) {
    h = (h * 33 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * A seeded random-number generator (mulberry32). Give it a seed and it
 * returns a function; each call gives the next number in 0…1.
 *
 * Why not just more hashes? Each print needs ~401 random numbers (a size,
 * plus x and y for 200 candidate spots). Seeding a generator with the
 * print's hash gives an endless, repeatable stream from one seed: the
 * same seed always produces the same sequence, so the wall is identical
 * on every visit.
 */
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A print's width for a given size, keeping its AREA equal to a 3:4 print
 * of that size.
 *
 * Area = width × height = width² × ratio, so for the same area:
 *   width = baseWidth × √(BASE_RATIO ÷ ratio)
 *
 *   3:4  portrait (1.33)  → width × 1.00   (the reference)
 *   9:16 portrait (1.78)  → width × 0.87   narrower, so not as tall
 *   3:2  landscape (0.67) → width × 1.41   wider, so not as small
 *
 * Without this, a 9:16 print at the large size would be 15% of the canvas
 * tall, crowding its neighbours and making overlaps likely.
 */
function printWidth(baseWidth: number, ratio: number): number {
  return baseWidth * Math.sqrt(BASE_RATIO / ratio);
}

/** A print's box on the canvas: centre + size, in canvas widths. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The clear space between two prints, in canvas widths.
 *
 * Measured edge to edge, not centre to centre, because the prints have
 * different sizes: two big prints can have close centres and already
 * touch. Along each axis, subtract the half-sizes from the centre
 * distance; the LARGER of the two gaps is the room between them.
 *
 *   ┌──┐   gapX     ┌────┐
 *   │A │◄──────────►│ B  │   gapX > 0 → separated sideways
 *   └──┘            └────┘
 *
 * Positive = space between them. Negative = they overlap.
 */
function gapBetween(a: Box, b: Box): number {
  const gapX = Math.abs(a.x - b.x) - (a.w + b.w) / 2;
  const gapY = Math.abs(a.y - b.y) - (a.h + b.h) / 2;
  return Math.max(gapX, gapY);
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
 * Scatter the prints evenly, with no grid ("best-candidate" sampling).
 *
 *   1. Shuffle: sort by hash(id), so the rooms mix instead of the wall
 *      filling in content order (all of Room I, then Room II…).
 *   2. Biggest first: pick every print's size, then place the large ones
 *      before the small ones. Big prints need big holes, which only exist
 *      early on; the small ones fit the gaps left between them. (Placed in
 *      shuffle order instead, a late large print sometimes found no clear
 *      spot and overlapped a neighbour.)
 *   3. For each print in turn:
 *        try CANDIDATES random spots on the canvas
 *        score each spot by its clear space to the NEAREST placed print
 *        keep the roomiest spot
 *
 *        candidate A: nearest print is close  → score low
 *        candidate B: nearest print is far    → score high ✓ kept
 *
 * Every print lands in the biggest hole left so far, which spreads them
 * evenly over the whole canvas: corners and edges fill as well as the
 * middle, so there's no empty patch to drag into (the old grid left one
 * bottom-right, where its last row ran out). The spots are random, so
 * nothing lines up in rows or columns.
 *
 * Trade-off: each print's spot depends on the prints placed before it, so
 * adding or removing a photo reshuffles the wall. That's fine: there's no
 * "spot" anyone needs to find again.
 *
 * Cost: 86 prints × 200 spots × up to 86 comparisons ≈ 1.5M cheap checks,
 * a few milliseconds, and it runs on the server, never on her phone.
 */
function placePrints(plates: WallPlate[]): { prints: PlacedPrint[]; height: number } {
  const height = plates.length * AREA_PER_PRINT;
  const placed: Box[] = [];

  // Steps 1 + 2. Each print gets its own seeded generator; its first number
  // picks the size, and the rest feed its candidate spots below. The size
  // sort is stable, so prints of the same size keep their shuffled order.
  const queue = [...plates]
    .sort((a, b) => hash(a.id) - hash(b.id))
    .map((plate) => {
      const random = seededRandom(hash(plate.id));
      const ratio = plate.image.height / plate.image.width;
      const w = printWidth(PRINT_SIZES[Math.floor(random() * PRINT_SIZES.length)], ratio);
      // h follows the photo's own shape: prints are never cropped.
      return { plate, random, w, h: w * ratio };
    })
    // Biggest AREA first (w × h), now that shapes differ in width.
    .sort((a, b) => b.w * b.h - a.w * a.h);

  // Step 3.
  const prints = queue.map(({ plate, random, w, h }) => {

    let best: Box = { x: 0.5, y: height / 2, w, h };
    let bestScore = -Infinity;

    for (let i = 0; i < CANDIDATES; i++) {
      // A random centre that keeps the WHOLE print on the canvas, EDGE
      // away from its sides. (Draggable's bounds are the canvas box, so a
      // print hanging off the edge could never be dragged fully into view.)
      const candidate: Box = {
        x: w / 2 + EDGE + random() * (1 - w - 2 * EDGE),
        y: h / 2 + EDGE + random() * (height - h - 2 * EDGE),
        w,
        h,
      };

      // Clear space to the nearest print placed so far. The very first
      // print has no neighbours, so every spot scores Infinity and the
      // first candidate wins.
      let score = Infinity;
      for (const other of placed) {
        score = Math.min(score, gapBetween(candidate, other));
      }

      if (score > bestScore) {
        best = candidate;
        bestScore = score;
      }
    }

    placed.push(best);

    return {
      plate,
      left: best.x * 100,
      top: (best.y / height) * 100,
      width: w * 100,
    };
  });

  return { prints, height };
}

export function WallRoom({ room, plates, wall }: WallRoomProps) {
  const { prints, height } = placePrints(plates);

  return (
    <RoomSection room={room}>
      {/*
        The stage: the window onto the wall, and the drag's bounds. 75svh,
        not a full screen, on purpose: on iPhone a drag inside the stage
        moves the WALL, so there must always be a band of paper above or
        below it where a swipe still scrolls the page. Otherwise she'd be
        stuck on it.

        -mx-4 md:-mx-20 cancels RoomSection's side padding, so the stage
        runs edge to edge without overflowing. select-none and
        [-webkit-touch-callout:none] stop text selection and the iOS
        long-press "Save image" sheet from interrupting a drag.

        motion-safe:[clip-path:inset(100%_0_0_0)] is the CLOSED mask (the
        blind fully down), already in the server HTML so the wall never
        flashes before WallReveal raises it. motion-safe: means Reduce
        Motion never gets the mask, so the wall is simply there.
      */}
      <WallReveal>
        <WallDrag>
          <div
            data-wall-stage=""
            className="relative -mx-4 mt-16 h-[75svh] select-none overflow-hidden [-webkit-touch-callout:none] motion-safe:[clip-path:inset(100%_0_0_0)] md:-mx-20 md:mt-24"
          >
            {/*
            The canvas: far bigger than the stage, centred on it.

            Width is in vw so the prints have a sensible size on each screen:
              phone   340vw → the widest print ≈ 41vw
              desktop 160vw → the widest print ≈ 19vw
            (the widest is a large landscape: see printWidth)
            Its height comes from aspect-ratio (1 : height, both in canvas
            widths, see placePrints), so the scatter keeps its shape at
            every width.

            Centring uses left/top 50% plus Tailwind's -translate-*. In
            Tailwind v4 those set the CSS `translate` property, which is
            separate from `transform`, so GSAP's drag (which writes
            `transform`) adds to it instead of overwriting it.
          */}
            <div
              data-wall-canvas=""
              className="absolute left-1/2 top-1/2 w-[340vw] -translate-x-1/2 -translate-y-1/2 md:w-[160vw]"
              style={{ aspectRatio: `1 / ${height}` }}
            >
              {prints.map(({ plate, left, top, width }) => (
                <Image
                  key={plate.id}
                  src={plate.image}
                  alt={plate.alt}
                  // Widest print ≈ 41vw on phones and 19vw on desktop (see the
                  // canvas above), so the browser never fetches a file too
                  // small for the largest prints, or a huge one for any. Lazy by default: only prints near the
                  // screen load, which matters with 86 of them.
                  sizes="(min-width: 768px) 20vw, 42vw"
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

            The radial paper glow behind it keeps the ink text readable
            (AA contrast) whatever photo drifts underneath. The h3 inherits
            ink from the page, like every other room on paper.

            motion-safe:opacity-0: hidden in the server HTML until WallReveal
            fades it in, just after the wall opens. Opacity only, so the h3
            stays in the accessibility tree the whole time.
          */}
            <div
              data-wall-line=""
              className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center motion-safe:opacity-0"
            >
              {/* px-8 on phones: the one-line text is nearly screen-wide
                  there, and the glow must still reach past both ends. */}
              <div className="bg-[radial-gradient(closest-side,var(--color-paper)_40%,transparent)] px-8 py-20 md:px-16">
                <Heading
                  text={wall.line}
                  // h3: it sits under the room's own h2 heading.
                  level="h3"
                  // One line, always: whitespace-nowrap stops the wrap, and
                  // the size keeps that line inside the screen.
                  //   clamp(24px, 7vw, 56px)
                  //   iPhone (390px) → ≈27px → the line is ≈300px wide
                  //   desktop        → caps at 56px, a quiet line on the wall
                  // Even on a 320px screen the floor (24px) fits; if it ever
                  // didn't, the stage's overflow-hidden would clip it, never
                  // the page.
                  className="whitespace-nowrap text-center text-[clamp(1.5rem,7vw,3.5rem)]"
                />
              </div>
            </div>
          </div>
        </WallDrag>
      </WallReveal>

      {/* The gesture hint, then the colophon: the last words on the page. */}
      {/* text-graphite, not paper-line: paper-line is a hairline tint and
          fails contrast as text on paper; graphite is ≈5:1 (AA). */}
      <p className="label mt-4 text-graphite">drag to wander</p>
      {/*
        The colophon, on ONE line at every width.

        It's ~50 characters of mono. In JetBrains Mono every character is
        0.6em wide, plus .label's 0.06em tracking = 0.66em each, so the
        line is about 33em wide. At .label's usual 12px that's ~400px,
        wider than an iPhone's text column (390px − 32px of padding), and
        "2026" wrapped.

        On phones (max-md:) the size becomes
          min(10px, (100vw − 2rem) / 34)
        → 10px on most phones (≈330px of line, fits a 375px screen)
        → shrinks a little on smaller ones, so it always fits (34, not 33,
          leaves a hair of slack). Never wider than the column, so
          whitespace-nowrap can't push the page sideways (no horizontal
          overflow, ever).
        Desktop keeps 12px: the line fits easily from 768px up.

        `length:` tells Tailwind the arbitrary value is a font SIZE, not a
        colour (text-[…] can be either). The trailing `!` is needed because
        .label lives in the same utilities layer as Tailwind's classes, so
        without it .label's 12px could win on source order.
      */}
      <p className="label mt-16 whitespace-nowrap text-graphite max-md:text-[length:min(0.625rem,calc((100vw-2rem)/34))]! md:mt-24">
        {wall.colophon}
      </p>
    </RoomSection>
  );
}
