/**
 * TableRoom.tsx — Room I, "At the Table". PASS A: static layout.
 *
 * One horizontal track of plates for every screen size:
 *
 *   iPhone (final behaviour — per the mobile rules, no pin on touch):
 *   ┌────────────────────────┐
 *   │ ┌──────────────┐ ┌─────│──┐   CSS scroll-snap carousel.
 *   │ │   plate 001  │ │ 002 │  │   Each plate ~78vw wide, so the next
 *   │ └──────────────┘ └─────│──┘   one PEEKS at the edge → "swipe me".
 *   └────────────────────────┘
 *
 *   Desktop (temporary — Pass B pins the section and scrubs this track
 *   with GSAP as you scroll vertically):
 *   ┌──────┐  ┌────────┐ ┌────┐  ┌──────┐
 *   │ tall │  │  wide  │ │sm. │  │ tall │ …   mixed heights = plates of
 *   │      │  └────────┘ └────┘  │      │     different sizes on a long table
 *   └──────┘                     └──────┘
 *
 * Until Pass B lands, the desktop row scrolls sideways natively
 * (trackpad swipe / shift+wheel / scrollbar), which is ALSO exactly the
 * reduced-motion version we'll keep later. So Pass A is never throwaway.
 *
 * Server Component: zero JavaScript ships for this room.
 */
import type { DisplayPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateImage } from "@/components/PlateImage";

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
 * scroll container's edge.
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
 * id ("wings-date") picks its lift. Math.random() would reshuffle on every
 * load AND produce different HTML on the server vs. the browser → a
 * hydration mismatch. A hash of the id has neither problem, and a plate
 * keeps its spot even if you reorder the array.
 */
function hash(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) {
    // h * 33 + charCode, kept as an unsigned 32-bit integer (>>> 0).
    h = (h * 33 + id.charCodeAt(i)) >>> 0;
  }
  return h;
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
          {/*
            The track.
            - -mx-4 / md:-mx-20 cancels RoomSection's side padding so the
              track bleeds to the screen edges (plates slide off-screen
              instead of being clipped at a margin). px-* puts the padding
              back INSIDE the scroll area so the first plate still lines up with
              the heading. Net width = section width → no page overflow.
            - snap-x snap-mandatory + snap-start on each plate: a swipe
              always comes to rest with a plate aligned to the left edge.
              scroll-px-* makes that "left edge" the padded edge, not 0.
            - overflow-x-auto: the track scrolls; the PAGE never does.
            - items-end: plates rest on a shared "table line" at the
              bottom; each plate's lift (margin-bottom, see LIFT_CLASSES)
              then raises it off that line, so no two neighbours align.
            - Scrollbar hidden on phones (swipe is obvious there), kept on
              desktop until Pass B, as the visible affordance for a mouse.
            - role="region" + aria-label + tabIndex={0}: a scrollable box
              must be reachable by keyboard (arrow keys scroll it once
              focused) and announced by name to screen readers.
          */}
          <div
            role="region"
            aria-label={`${room.name}: ${plates.length} plates, scroll sideways`}
            tabIndex={0}
            className="-mx-4 mt-16 flex snap-x snap-mandatory items-end gap-4 overflow-x-auto scroll-px-4 px-4 pb-6 [scrollbar-width:none] md:-mx-20 md:mt-24 md:gap-10 md:scroll-px-20 md:px-20 md:[scrollbar-width:thin]"
          >
            {plates.map((plate, index) => (
              <PlateImage
                key={plate.id}
                plate={plate}
                // shrink-0: flex items would otherwise squeeze to fit the
                // row; plates must keep their size and overflow sideways.
                // Phone: fixed 78vw width, height follows the photo.
                // Desktop: fixed height (see desktopHeight), width follows.
                // Lift: this plate's scattered vertical offset.
                className={`shrink-0 snap-start w-[78vw] h-auto md:w-auto ${desktopHeight(plate, index)} ${LIFT_CLASSES[lifts[index]]}`}
                // Matches the rendered widths above: 78vw on phones; on
                // desktop the widest case (tall portrait / wide landscape)
                // is roughly 40% of the viewport.
                sizes="(min-width: 768px) 40vw, 78vw"
              />
            ))}
          </div>

          {/* Plain-text affordance + count. Phone says swipe, desktop scroll. */}
          <p className="label mt-2 text-graphite">
            {plates.length} {plates.length === 1 ? "plate" : "plates"} ·{" "}
            <span className="md:hidden">swipe →</span>
            <span className="hidden md:inline">scroll sideways →</span>
          </p>
        </>
      )}
    </RoomSection>
  );
}
