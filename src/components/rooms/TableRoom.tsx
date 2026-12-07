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
import type { NumberedPlate, Room } from "@/content/types";
import { RoomSection } from "@/components/rooms/RoomSection";
import { PlateFigure } from "@/components/PlateFigure";

interface TableRoomProps {
  room: Room;
  plates: NumberedPlate[];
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
function desktopHeight(plate: NumberedPlate, index: number): string {
  if (index % 3 === 2) return "md:h-[min(34svh,320px)]"; // small "side dish"
  if (plate.orientation === "landscape") return "md:h-[min(44svh,420px)]";
  return "md:h-[min(60svh,560px)]"; // portrait / square: the tall plates
}

export function TableRoom({ room, plates }: TableRoomProps) {
  return (
    <RoomSection room={room}>
      {plates.length > 0 && (
        <>
          {/*
            The track.
            - -mx-4 / md:-mx-20 cancels RoomSection's side padding so the
              track bleeds to the screen edges (plates slide off-screen
              instead of being clipped at a margin). px-* puts the padding
              back INSIDE the scroll area so plate 001 still lines up with
              the heading. Net width = section width → no page overflow.
            - snap-x snap-mandatory + snap-start on each plate: a swipe
              always comes to rest with a plate aligned to the left edge.
              scroll-px-* makes that "left edge" the padded edge, not 0.
            - overflow-x-auto: the track scrolls; the PAGE never does.
            - items-end: plates of different heights share a "table line"
              at the bottom, so captions sit on one baseline.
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
              <PlateFigure
                key={plate.id}
                plate={plate}
                // shrink-0: flex items would otherwise squeeze to fit the
                // row; plates must keep their size and overflow sideways.
                // w-min: the figure is exactly as wide as its image, so a
                // long title WRAPS under the photo instead of stretching it.
                className="w-min shrink-0 snap-start"
                // Phone: fixed 78vw width, height follows the photo.
                // Desktop: fixed height (see desktopHeight), width follows.
                imageClassName={`w-[78vw] h-auto md:w-auto ${desktopHeight(plate, index)}`}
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
