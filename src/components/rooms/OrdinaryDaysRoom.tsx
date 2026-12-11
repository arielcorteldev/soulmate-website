/**
 * OrdinaryDaysRoom.tsx — Room III, "Ordinary Days": the quiet column.
 *
 * One photo at a time down a single column, at modest sizes, stepping
 * left, right and centre, with a lot of paper in between:
 *
 *   ┌────┐
 *   │    │                    step 0: left
 *   └────┘
 *                 ┌────┐
 *                 │    │      step 1: right
 *                 └────┘
 *         ┌──────────┐
 *         │          │        step 2: centre (a landscape here, wider)
 *         └──────────┘
 *     ┌────┐
 *     │    │                  step 3: inset from the left
 *     └────┘
 *                …            steps repeat for photo 6, 7, …
 *
 * It's the calm room between the Interlude (cinema on Night) and the
 * pinned Letters. So: no pin, no parallax. Each photo just unmasks once as
 * it arrives. Scrolling is the only move.
 *
 * Division of labour (same split as Room II):
 *   OrdinaryDaysRoom (this file, Server Component): WHAT is shown. Each
 *     photo's width, position and gap, rendered to HTML on the server.
 *   OrdinaryDaysReveal (client component): HOW it appears. It opens the
 *     mask on each photo once, as the photo scrolls in.
 *
 * Positions and sizes are design choices, not facts about a photo, so
 * they live here and not in the selectors (the same rule as Room I's
 * scatter and Room II's SLOTS).
 */
import type { CSSProperties } from "react";
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";
import { OrdinaryDaysReveal } from "@/components/rooms/OrdinaryDaysReveal";

interface OrdinaryDaysRoomProps {
  room: Room;
  plates: DisplayPlate[];
}

/* ------------------------------------------------------------------ */
/* The rhythm                                                          */
/* ------------------------------------------------------------------ */

/**
 * Where a photo sits across the column.
 *   left / right / center: flush to that side, or centred.
 *   inset: a step in from the left, so the zig-zag never becomes a
 *          strict left-right ping-pong.
 */
type Align = "left" | "right" | "center" | "inset";

interface Step {
  align: Align;
  /**
   * Portrait width at this step, as % of the column, per screen size.
   * Varying it a little from step to step keeps the column from reading
   * as a uniform stack. Landscapes ignore it (see LANDSCAPE_WIDTH).
   */
  phone: number;
  desktop: number;
}

/**
 * The hand-tuned rhythm. Photo 1 takes step 1, photo 2 step 2, and so on;
 * photo 6 starts the pattern again. Five steps, so the repeat never lines
 * up with an even count of photos and the pattern is hard to spot.
 *
 * Phone widths (54–66%) give about one photo per screen. Desktop widths
 * (26–32%) are the "modest sizes": the paper around each photo is the
 * point of this room, so the photos never get big.
 */
const STEPS: Step[] = [
  { align: "left", phone: 62, desktop: 30 },
  { align: "right", phone: 54, desktop: 26 },
  { align: "center", phone: 66, desktop: 32 },
  { align: "inset", phone: 58, desktop: 28 },
  { align: "right", phone: 60, desktop: 30 },
];

/**
 * Landscapes get one fixed, wider width wherever they fall. At a
 * portrait's width a landscape would come out short and small; wider
 * gives the two shapes about the same weight on the page.
 */
const LANDSCAPE_WIDTH = { phone: 86, desktop: 46 } as const;

/** How far "inset" steps in from the left, in % of the column. */
const INSET = { phone: 12, desktop: 16 } as const;

/**
 * Left margin (in % of the column) that puts a photo of `width`% at
 * `align`. Every position is just a left margin, so the column stays a
 * plain block: no grid, no absolute positioning, and since margin + width
 * never goes past 100%, nothing can overflow sideways.
 */
function marginLeft(align: Align, width: number, inset: number): number {
  switch (align) {
    case "left":
      return 0;
    case "right":
      return 100 - width;
    case "center":
      return (100 - width) / 2;
    case "inset":
      // Math.min: never push a wide photo (a landscape) past the right edge.
      return Math.min(inset, 100 - width);
  }
}

/** Width of photo `index` on each screen size, in % of the column. */
function widthsFor(plate: DisplayPlate, index: number) {
  if (plate.orientation === "landscape") return LANDSCAPE_WIDTH;
  const step = STEPS[index % STEPS.length];
  return { phone: step.phone, desktop: step.desktop };
}

/**
 * The photo's width and left margin as CSS custom properties.
 *
 * Why variables instead of Tailwind classes: the numbers are computed per
 * photo, and Tailwind only generates classes it finds written out in the
 * source. So the numbers go into variables (inline style), and one fixed
 * set of classes reads them (same trick as Room II's placementVars):
 *
 *   style:     --w: 62%; --ml: 0%; --md-w: 30%; --md-ml: 0%;
 *   className: w-(--w) ml-(--ml) md:w-(--md-w) md:ml-(--md-ml)
 */
function placementVars(plate: DisplayPlate, index: number): CSSProperties {
  const { align } = STEPS[index % STEPS.length];
  const width = widthsFor(plate, index);

  return {
    "--w": `${width.phone}%`,
    "--ml": `${marginLeft(align, width.phone, INSET.phone)}%`,
    "--md-w": `${width.desktop}%`,
    "--md-ml": `${marginLeft(align, width.desktop, INSET.desktop)}%`,
    // React's CSSProperties type doesn't list custom properties
    // ("--anything"), so this tells TypeScript the object is a valid style.
  } as CSSProperties;
}

/**
 * The `sizes` hint: the photo's width as a share of the screen. The column
 * is the screen minus RoomSection's side padding, so using the column %
 * as vw is slightly generous, which means the browser never picks a file
 * that's too small.
 */
function sizesFor(plate: DisplayPlate, index: number): string {
  const width = widthsFor(plate, index);
  return `(min-width: 768px) ${width.desktop}vw, ${width.phone}vw`;
}

export function OrdinaryDaysRoom({ room, plates }: OrdinaryDaysRoomProps) {
  return (
    <RoomSection room={room}>
      {/* No photos yet: show the heading only, like Rooms I and II. */}
      {plates.length > 0 && (
        // OrdinaryDaysReveal renders this wrapper and opens the masks
        // inside it; everything below is still rendered here, on the server.
        <OrdinaryDaysReveal className="mt-16 md:mt-24">
          {/* The column. A plain block list, with the paper between photos
              as space-y: about a third of a phone screen, a quarter of a
              desktop one. svh (not vh) per the mobile rules, so the gaps
              don't jump when Safari's toolbar shows or hides. These gaps
              are what make the room feel quiet: don't tighten them to fit
              more photos on screen. */}
          <ul className="space-y-[30svh] md:space-y-[24svh]">
            {plates.map((plate, index) => (
              // The frame: owns the width and position (via the variables).
              <li
                key={plate.id}
                style={placementVars(plate, index)}
                className="w-(--w) ml-(--ml) md:w-(--md-w) md:ml-(--md-ml)"
              >
                {/* The mask: OrdinaryDaysReveal opens this with clip-path.

                    motion-safe:[clip-path:inset(100%_0_0_0)] is the CLOSED
                    mask, already in the server HTML, so the photo never
                    flashes on screen before the JS opens it (the same
                    pattern as Room II). motion-safe: means it only applies
                    when Reduce Motion is off, so a reduced-motion visitor
                    never gets a hidden photo that nothing will open. */}
                <div data-od-reveal className="motion-safe:[clip-path:inset(100%_0_0_0)]">
                  <PlateImage plate={plate} sizes={sizesFor(plate, index)} className="h-auto w-full" />
                </div>
              </li>
            ))}
          </ul>
        </OrdinaryDaysReveal>
      )}
    </RoomSection>
  );
}
