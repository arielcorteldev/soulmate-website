/**
 * TableRoom.tsx — Room I, "At the Table".
 *
 * One long row of plates, at mixed sizes and scattered heights:
 *
 *   ┌──────┐  ┌────────┐ ┌────┐  ┌──────┐
 *   │ tall │  │  wide  │ │sm. │  │ tall │ …   mixed heights = plates of
 *   │      │  └────────┘ └────┘  │      │     different sizes on a long table
 *   └──────┘                     └──────┘
 *
 * As she scrolls down, the room pins and the row slides sideways; each
 * plate floats in from the right edge and settles into its spot.
 *
 * Division of labour:
 *   TableRoom  (this file, Server Component) — WHAT is shown: each plate's
 *              size and scatter, rendered to HTML on the server.
 *   TableTrack (client component)            — HOW it moves: pin + scrub +
 *              the per-plate drift, on desktop and iPhone alike, static
 *              under Reduce Motion.
 *
 * Each plate is a wrapper <div> (the row's direct child) holding one
 * PlateImage. TableTrack relies on that shape: the wrapper is the drift's
 * TRIGGER and never moves; only the image inside it drifts. (Moving the
 * trigger itself made ScrollTrigger measure the plate 180px too far right,
 * so the last plate never settled and sat on the screen's edge.)
 */
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";
import { TableTrack } from "@/components/rooms/TableTrack";

interface TableRoomProps {
  room: Room;
  plates: DisplayPlate[];
}

/**
 * Desktop image heights, chosen per plate. Sizing by HEIGHT (width auto)
 * keeps every photo's true aspect ratio, and varying the height is what
 * creates the "mixed-size plates" rhythm from the visual direction.
 *
 * Every 3rd plate drops to a small size so the row never reads as a
 * uniform strip. min(svh, px) = scale with the screen, but cap on very
 * tall monitors. svh (not vh) per the mobile rules.
 */
function desktopHeight(plate: DisplayPlate, index: number): string {
  if (index % 3 === 2) return "md:h-[min(34svh,320px)]"; // small "side dish"
  if (plate.orientation === "landscape") return "md:h-[min(44svh,420px)]";
  return "md:h-[min(60svh,560px)]"; // portrait / square: the tall plates
}

/**
 * Phone image widths, chosen per plate: the iPhone twin of desktopHeight.
 *
 * Phones size by WIDTH (height auto) instead, because the screen is narrow:
 * a width in vw guarantees the next plate peeks in at the edge. Portrait
 * vs. landscape already varies the height; on top of that, the same
 * "every 3rd plate is a small side dish" rhythm as desktop keeps the row,
 * which slides past as she scrolls, from reading as a uniform strip.
 *
 *   index:  0     1     2     3     4     5    …
 *   width: 78vw  78vw  56vw  78vw  78vw  56vw  …
 *
 * Same index rule as desktopHeight on purpose, so a plate is "small" on
 * both screens. md:w-auto (in TableRoom's className) hands width back to
 * the desktop height above 768px.
 */
function phoneWidth(index: number): string {
  if (index % 3 === 2) return "w-[56vw]"; // small "side dish"
  return "w-[78vw]";
}

/* ------------------------------------------------------------------ */
/* Scatter: "random" vertical offsets that are the same on every visit */
/* ------------------------------------------------------------------ */

/**
 * How far each lift level raises a plate off the table line.
 *
 *   level:     0      1        2        3         4
 *   iPhone:    0px    10px     20px     30px      40px    (gentle: swiping stays clean)
 *   desktop:   0px    36px     72px     108px     144px   (clearly scattered)
 *
 * Why margin-bottom and not transform: translateY?  Because the track
 * aligns plates to the bottom (items-end), a bottom margin LIFTS a plate
 * — and margins take part in layout, so the track grows to fit the
 * tallest lifted plate. A transform would move the pixels without
 * telling the layout, and a lifted plate could get clipped by the
 * scroll container's edge. (It also leaves transforms free for
 * TableTrack's drift, so the two never overwrite each other.)
 *
 * Why a fixed lookup of full class names: Tailwind generates CSS by
 * scanning the source for class strings. "md:mb-27" written out here is
 * found; a string glued together at runtime ("md:mb-" + n) would not be.
 */
const LIFT_CLASSES = [
  "mb-0 md:mb-0",
  "mb-2.5 md:mb-9",
  "mb-5 md:mb-18",
  "mb-7.5 md:mb-27",
  "mb-10 md:mb-36",
] as const;

/**
 * A tiny deterministic hash (djb2): turns a string into a number that
 * looks random but is ALWAYS the same for the same string.
 *
 * That's the trick behind "random, but the same every visit": the plate's
 * id ("food-date-pics-3") picks its lift. Math.random() would reshuffle on
 * every load AND produce different HTML on the server vs. the browser → a
 * hydration mismatch. A hash of the id has neither problem, and a plate
 * keeps its spot even if you reorder the array.
 *
 * Why the extra mixing step at the end: djb2 alone adds the LAST character
 * straight onto the hash, so numbered ids ("…-1", "…-2", "…-3") come out
 * exactly 1 apart, and `% 5` turns them into a staircase of lifts
 * (0, 1, 2, 3, 4, …). The mix (MurmurHash3's 32-bit finaliser) scrambles
 * every bit, so neighbouring ids land on unrelated levels. Still
 * deterministic: same id in, same number out.
 */
function hash(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) {
    // h * 33 + charCode, kept as an unsigned 32-bit integer (>>> 0).
    h = (h * 33 + id.charCodeAt(i)) >>> 0;
  }
  // Finaliser: fold the high bits down (^ >>>), then multiply by odd
  // constants (Math.imul = true 32-bit multiply; plain * would lose
  // precision past 2^53). After this, a 1-apart input differs everywhere.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Pick a lift level per plate. Pure randomness can give two neighbours
 * the SAME level, and a pair at equal height reads as "aligned" — the
 * exact thing we're avoiding. So if a plate lands on its left neighbour's
 * level, it jumps 2 levels away (wrapping around 0–4).
 *
 * Computed once for the whole row (not per plate in isolation) because
 * each plate's level depends on the one before it.
 */
function liftLevels(plates: DisplayPlate[]): number[] {
  const levels: number[] = [];
  for (const plate of plates) {
    let level = hash(plate.id) % LIFT_CLASSES.length;
    const previous = levels[levels.length - 1];
    if (level === previous) level = (level + 2) % LIFT_CLASSES.length;
    levels.push(level);
  }
  return levels;
}

export function TableRoom({ room, plates }: TableRoomProps) {
  // One lift level per plate, same index as `plates` (see liftLevels).
  const lifts = liftLevels(plates);

  return (
    <RoomSection room={room}>
      {plates.length > 0 && (
        <>
          {/* mt-* lives on a wrapper, not on TableTrack's pinned root:
              pinned elements behave most predictably without margins. */}
          <div className="mt-16 md:mt-24">
            <TableTrack label={`${room.name}: ${plates.length} plates`}>
              {plates.map((plate, index) => (
                // The plate's slot in the row: everything about its PLACE
                // lives here, on a box that never moves.
                //   - shrink-0: flex items would otherwise squeeze to fit
                //     the row; plates must keep their size and overflow
                //     sideways.
                //   - snap-start: the Reduce Motion swipe carousel snaps
                //     to slots.
                //   - Lift: this plate's scattered vertical offset (a
                //     margin, so the row grows to fit it).
                // No width of its own: it shrink-wraps the image.
                <div
                  key={plate.id}
                  className={`shrink-0 snap-start ${LIFT_CLASSES[lifts[index]]}`}
                >
                  <PlateImage
                    plate={plate}
                    // Size only (the image is what TableTrack drifts):
                    // Phone: fixed width (see phoneWidth), height follows.
                    // Desktop: fixed height (see desktopHeight), width follows.
                    className={`${phoneWidth(index)} h-auto md:w-auto ${desktopHeight(plate, index)}`}
                    // The widest rendered size, so the browser never picks a
                    // file too small: 78vw on phones (the small 56vw plates
                    // just get a slightly sharper file than they need); on
                    // desktop the widest case (tall portrait / wide
                    // landscape) is roughly 40% of the viewport.
                    sizes="(min-width: 768px) 40vw, 78vw"
                  />
                </div>
              ))}
            </TableTrack>
          </div>

          {/* Plain-text affordance + count. The hint names the gesture
              that actually moves the row:
                motion on (any screen)        → pinned scrub  → "scroll →"
                Reduce Motion, desktop        → scrollbar     → "scroll →"
                Reduce Motion, phone (<768px) → swipe carousel → "swipe →"
              So only one case says swipe. max-md: = below 768px, and
              motion-reduce: = the OS "Reduce Motion" setting; stacked,
              both must be true. Pure CSS, so it's right on first paint
              with no JavaScript. The count is a room-level number, never
              on or under one photo, so it keeps "photos carry no text". */}
          <p className="label mt-2 text-graphite">
            {plates.length} {plates.length === 1 ? "plate" : "plates"} ·{" "}
            <span className="hidden max-md:motion-reduce:inline">swipe →</span>
            <span className="max-md:motion-reduce:hidden">scroll →</span>
          </p>
        </>
      )}
    </RoomSection>
  );
}
