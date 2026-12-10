/**
 * OvertureGrid.tsx — the Overture's contact sheet (Server Component).
 *
 * A still, one-screen grid of 12 equal plates: no scroll, no drag. On
 * desktop, hovering a plate leans it closer and dims the rest; on touch,
 * pressing and holding one does the same (OverturePress). OvertureRoom
 * layers it over the section's ink, and OvertureIntro reveals it plate by
 * plate as beat ③.
 *
 * THE SHAPE
 *
 *   portrait (phones): 3 cols × 4 rows     landscape: 6 cols × 2 rows
 *   ┌───┬───┬───┐                          ┌───┬───┬───┬───┬───┬───┐
 *   │   │   │   │                          │   │   │   │   │   │   │
 *   ├───┼───┼───┤                          ├───┼───┼───┼───┼───┼───┤
 *   │   │   │   │  every cell is 3:4,      │   │   │   │   │   │   │
 *   ├───┼───┼───┤  the photo cropped to    └───┴───┴───┴───┴───┴───┘
 *   │   │   │   │  fill it (object-cover)
 *   ├───┼───┼───┤                          The lines are 6px of ink: the
 *   │   │   │   │                          gap between cells AND the
 *   └───┴───┴───┘                          padding at the sheet's edge.
 *
 * 12 is chosen because it fills every row on BOTH screen shapes (3×4 and
 * 6×2), so there's never a half-empty row.
 *
 * FITTING ONE SCREEN
 *
 * Because every cell is 3:4, the whole sheet has a fixed shape:
 *   portrait   3 cells wide × 4 tall → (3×3) : (4×4) = 9:16
 *   landscape  6 cells wide × 2 tall → (6×3) : (2×4) = 9:4
 * So its width can be capped two ways, and the smaller one wins:
 *
 *   width = min( 100% of the screen width ,
 *                usable screen height × sheet ratio )
 *                └ the widest sheet that is still short enough to fit
 *
 * On a phone the screen's width usually runs out first (ink above and
 * below the sheet); on a wide, short screen the height does (ink at the
 * sides). Either way the sheet is centred and never overflows.
 *
 * Why crop here when other rooms never crop: a uniform grid IS the design
 * (a contact sheet reads through its even rhythm), and each cell is small,
 * so a light crop costs little. overture.ts asks for photos with their
 * subject near the middle for this reason.
 */
import Image from "next/image";
import type { OverturePlate } from "@/content/types";
import { OverturePress } from "@/components/rooms/OverturePress";

/** Plates in the sheet: fills 3×4 (portrait) and 6×2 (landscape) exactly. */
const GRID_SIZE = 12;

export function OvertureGrid({ plates }: { plates: OverturePlate[] }) {
  // The layout is designed for exactly 12. Extras are dropped (better than
  // overflowing the screen). Too few would leave holes in the last row, so
  // in development say so loudly. NODE_ENV is "production" in real builds,
  // so she never sees this; it prints in the dev server's terminal.
  if (process.env.NODE_ENV !== "production" && plates.length !== GRID_SIZE) {
    console.warn(
      `[OvertureGrid] expected ${GRID_SIZE} plates in overture.ts, got ${plates.length}.`,
    );
  }
  const placed = plates.slice(0, GRID_SIZE);

  return (
    // Fills the section and centres the sheet in both directions, so any
    // leftover space (from the width/height cap below) is even ink on
    // opposite sides.
    <div className="flex h-full w-full items-center justify-center">
      {/* The sheet.
          - The width caps, from the "FITTING ONE SCREEN" note above:
              portrait:  min(100%, (100svh − 2rem) × 9/16)
              landscape: min(100%, (100svh − 2rem) × 9/4)
            The 2rem is slack for the gutters and padding, which the pure
            9:16 / 9:4 ratios leave out, so they can't push the sheet taller
            than the screen. Underscores are spaces in Tailwind's arbitrary
            values: CSS calc() requires spaces around "-".
          - gap-1.5 / p-1.5 = 6px: the same ink line between cells and
            around the edge, so all the lines look alike.
          - No row count: rows are as tall as their cells (aspect-[3/4]),
            and 12 cells fill 4 rows of 3, or 2 rows of 6.
          - The hover SPOTLIGHT (the last class). Read it inside out:
              &:has(>:hover)   this sheet, while one of its cells is hovered…
              >:not(:hover)    …its OTHER cells…
              opacity-35       …fade to 35%, so the ink shows through.
            It keys on a hovered CELL, not on the sheet: with plain
            group-hover, resting the mouse in a 6px gutter would dim all 12
            with nothing in focus. Here, between cells, nothing matches and
            everything is full strength. [@media(hover:hover)] keeps it off
            touch screens, where a tapped cell would stay "hovered" after
            the finger lifts. It's a fade, not motion, so it stays on under
            Reduce Motion.
          - The PRESS SPOTLIGHT (the touch twin): the same selector, keyed
            on [data-pressed] instead of :hover. OverturePress (wrapped
            around this sheet) sets that attribute on a cell while her
            finger holds it, and removes it on release or scroll. No hover
            gate needed: only a finger ever sets it.
          - select-none + [-webkit-touch-callout:none]: a long press on iOS
            would otherwise select text or pop the image "Save / Share"
            sheet over the photo she's holding. */}
      <OverturePress>
        <div className="grid w-[min(100%,calc((100svh_-_2rem)*9/16))] grid-cols-3 gap-1.5 p-1.5 select-none [-webkit-touch-callout:none] landscape:w-[min(100%,calc((100svh_-_2rem)*9/4))] landscape:grid-cols-6 [@media(hover:hover)]:[&:has(>:hover)>:not(:hover)]:opacity-35 [&:has(>[data-pressed])>:not([data-pressed])]:opacity-35">
          {placed.map((plate) => (
            // One cell. Its 3:4 box comes from aspect-[3/4] and the column
            // width. `relative` makes it the frame that the `fill` image
            // below stretches across.
            //
            // The cell, not the <img>, is what beat ③ unmasks:
            //   - data-overture-plate: the hook OvertureIntro uses.
            //   - motion-safe:[clip-path:inset(100%_0_0_0)]: the starting
            //     state, cut away from the top until nothing is left. The
            //     intro animates it to inset(0) so it uncovers upward. It's
            //     CSS, so the cell is hidden from the very first paint; it
            //     must match PLATE_HIDDEN in OvertureIntro.tsx. Under Reduce
            //     Motion there's no clip: the whole grid crossfades instead
            //     (see OvertureRoom).
            //   - overflow-hidden: belt and braces, so nothing of the image
            //     ever pokes past its cell. It also crops the hover zoom.
            //   - transition-opacity …: the spotlight's dim (set on the sheet
            //     above) fades at the same slow, heavy pace as the zoom, in
            //     both directions, so moving across the grid feels like one
            //     light drifting rather than cells flickering.
            <div
              key={plate.id}
              data-overture-plate
              className="relative aspect-[3/4] overflow-hidden transition-opacity duration-[1400ms] ease-archive motion-safe:[clip-path:inset(100%_0_0_0)]"
            >
              {/* - fill + object-cover: the photo covers its whole cell and the
                    overflow is cropped evenly from both sides (or top and
                    bottom), keeping the middle.
                  - loading="eager": the plates are on the first screen, hidden
                    only by a clip, so load them right away. They have ~3.6s
                    (beats ① and ②) to arrive before beat ③ shows them.
                  - sizes: a cell is about a third of a phone's width, or a
                    sixth of a landscape screen's. The browser picks a file
                    from the srcset to match, instead of the full original. */}
              <Image
                src={plate.image}
                alt={plate.alt}
                fill
                loading="eager"
                placeholder="blur"
                sizes="(orientation: landscape) 17vw, 34vw"
                // Hover: a slow zoom INSIDE the cell. The photo scales to 105%
                // but its cell (overflow-hidden, fixed 3:4) doesn't move, so
                // the frame stays still and the photo drifts closer. Nothing
                // flies, and the grid's lines never shift.
                //   - transition-transform + duration-[1400ms] + ease-archive:
                //     the "slow and heavy" motion rule (expo.out's CSS twin,
                //     1.4s), both zooming in and settling back out.
                //   - hover: Tailwind v4 wraps it in @media (hover: hover), so
                //     touch screens never get it (no "stuck" zoom after a tap).
                //   - [[data-pressed]_&]: the touch version. It compiles to
                //     `[data-pressed] img`: this image, while its cell is being
                //     held (OverturePress sets the attribute). 110%, not 105%:
                //     a phone cell is only a third of the screen and sits under
                //     her thumb, so the desktop amount barely reads there.
                //     Same transition, so it leans in and settles back at the
                //     same slow pace as the hover.
                //   - motion-safe: Reduce Motion users get no zoom at all (the
                //     dim on the sheet still works, for hover and press alike).
                className="object-cover transition-transform duration-[1400ms] ease-archive motion-safe:hover:scale-105 motion-safe:[[data-pressed]_&]:scale-110"
                // Which part of the photo object-cover keeps, from the
                // content's focus point (default: the middle). An inline
                // style, not a Tailwind class: Tailwind only generates classes
                // it finds spelled out in the source, so a class built from
                // data at runtime (object-[80%_50%]) would have no CSS.
                style={{ objectPosition: plate.focus ?? "50% 50%" }}
              />
            </div>
          ))}
        </div>
      </OverturePress>
    </div>
  );
}
