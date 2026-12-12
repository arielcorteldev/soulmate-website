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
 *   │   │   │   │                          │   │   │   │   │   │   │
 *   ├───┼───┼───┤  the sheet fills the     └───┴───┴───┴───┴───┴───┘
 *   │   │   │   │  whole screen on both
 *   ├───┼───┼───┤  shapes                  The lines are 6px of ink: the
 *   │   │   │   │                          gap between cells AND the
 *   └───┴───┴───┘                          padding at the sheet's edge.
 *
 * 12 is chosen because it fills every row on BOTH screen shapes (3×4 and
 * 6×2), so there's never a half-empty row.
 *
 * FILLING ONE SCREEN
 *
 * The sheet is the whole screen (100% × 100%), and its rows and columns
 * split it evenly (grid-rows-4 / grid-rows-2, plus the column count). So the
 * cells have no fixed ratio: they stretch to whatever share of the screen
 * they get, and object-cover crops each photo to fill its cell (each
 * plate's `focus` moves that crop off a face).
 *
 * Why not a fixed 3:4 cell (as it once was): 3:4 cells make a fixed sheet
 * shape (9:16 portrait, 9:4 landscape), and almost no screen is that
 * shape. An iPhone is taller than 9:16 and a desktop is taller than 9:4,
 * so both were left with bands of ink above and below. Filling the screen
 * makes the cells a little taller than 3:4 instead:
 *   iPhone 390×844    → cells ≈ 3:4.6
 *   desktop 1440×900  → cells ≈ 3:5.6
 * Only on an ultrawide (wider than 9:4) do the cells get wider than 3:4.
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
    // Fills the section. The sheet inside fills it too, so there's no
    // leftover space; the wrapper just gives the sheet a sized box to fill.
    <div className="flex h-full w-full items-center justify-center">
      {/* The sheet.
          - Size, from the "FILLING ONE SCREEN" note above: h-full w-full
            makes it the whole screen, and grid-rows-4 (portrait) /
            landscape:grid-rows-2 split its height evenly (each is
            repeat(n, minmax(0, 1fr))), so the cells stretch to fill it.
            No ink band above, below or at the sides.
          - gap-1.5 / p-1.5 = 6px: the same ink line between cells and
            around the edge, so all the lines look alike.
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
        <div className="grid h-full w-full grid-cols-3 grid-rows-4 gap-1.5 p-1.5 select-none [-webkit-touch-callout:none] landscape:grid-cols-6 landscape:grid-rows-2 [@media(hover:hover)]:[&:has(>:hover)>:not(:hover)]:opacity-35 [&:has(>[data-pressed])>:not([data-pressed])]:opacity-35">
          {placed.map((plate) => (
            // One cell. Its box is its grid track (a third × a quarter of the
            // screen in portrait, a sixth × a half in landscape), so it
            // stretches with the screen; there's no fixed ratio. `relative`
            // makes it the frame that the `fill` image below stretches across.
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
              className="relative overflow-hidden transition-opacity duration-[1400ms] ease-archive motion-safe:[clip-path:inset(100%_0_0_0)]"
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
